package repository

import (
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/database/postgres"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
	"github.com/google/uuid"
)

func CreateBeach(beach *models.Beach) error {
	return postgres.DB.Create(beach).Error
}

func GetBeachByID(id uuid.UUID) (*models.Beach, error) {
	var beach models.Beach
	if err := postgres.DB.First(&beach, "id = ?", id).Error; err != nil {
		return nil, err
	}
	return &beach, nil
}

func GetBeach(id uuid.UUID) (*models.Beach, error) {
	var beach models.Beach
	if err := postgres.DB.First(&beach, "id = ?", id).Error; err != nil {
		return nil, err
	}
	return &beach, nil
}

func GetAllBeaches() ([]models.Beach, error) {
	var beaches []models.Beach
	if err := postgres.DB.Find(&beaches).Error; err != nil {
		return nil, err
	}
	return beaches, nil
}

// NearbyBeach is a beach plus its straight-line distance from the search point.
type NearbyBeach struct {
	models.Beach
	DistanceKm float64 `gorm:"column:distance_km"`
}

// latitude/longitude are stored as text, so the CASE only casts values that
// look like numbers. (No "?" in the regex: GORM would read it as a placeholder.)
// One badly typed beach can't make the whole query fail.
const nearbyBeachesSQL = `
SELECT * FROM (
	SELECT b.*,
		6371 * 2 * asin(least(1, sqrt(
			power(sin(radians(c.lat - @lat) / 2), 2) +
			cos(radians(@lat)) * cos(radians(c.lat)) *
			power(sin(radians(c.lon - @lon) / 2), 2)
		))) AS distance_km
	FROM beaches b
	CROSS JOIN LATERAL (
		SELECT
			CASE WHEN trim(b.latitude)  ~ '^-{0,1}[0-9]+([.][0-9]+){0,1}$' THEN trim(b.latitude)::double precision  END AS lat,
			CASE WHEN trim(b.longitude) ~ '^-{0,1}[0-9]+([.][0-9]+){0,1}$' THEN trim(b.longitude)::double precision END AS lon
	) c
) nearby
WHERE distance_km <= @radius
ORDER BY distance_km
LIMIT @limit`

// GetBeachesNear returns the beaches within radiusKm of (lat, lon), closest first.
func GetBeachesNear(lat, lon, radiusKm float64, limit int) ([]NearbyBeach, error) {
	beaches := []NearbyBeach{}
	err := postgres.DB.Raw(nearbyBeachesSQL, map[string]any{
		"lat":    lat,
		"lon":    lon,
		"radius": radiusKm,
		"limit":  limit,
	}).Scan(&beaches).Error
	return beaches, err
}

// UpdateBeach reports whether the beach existed. Select lists the columns to
// write, so empty values (such as a removed photo) are saved too.
func UpdateBeach(id uuid.UUID, beach *models.Beach) (bool, error) {
	result := postgres.DB.
		Model(&models.Beach{}).
		Where("id = ?", id).
		Select("Name", "Description", "Longitude", "Latitude", "ImageURL", "Status", "Timezone", "UpdatedBy").
		Updates(beach)

	return result.RowsAffected > 0, result.Error
}

// DeleteBeach reports whether the beach existed.
func DeleteBeach(id uuid.UUID) (bool, error) {
	result := postgres.DB.Where("id = ?", id).Delete(&models.Beach{})

	return result.RowsAffected > 0, result.Error
}
