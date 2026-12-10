package Controller

import (
	"errors"
	"log"
	"math"
	"net/http"
	"strconv"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models/dto"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/repository"
	"github.com/gin-gonic/gin"
)

const (
	DefaultNearbyRadiusKm = 30.0
	MaxNearbyRadiusKm     = 200.0
	// Each beach in the answer may cost a WorldTides call, so cap the list.
	MaxNearbyResults = 50
)

type nearbyQuery struct {
	Lat, Lon, RadiusKm float64
}

func parseFloatParam(c *gin.Context, name string) (float64, bool, error) {
	raw := c.Query(name)
	if raw == "" {
		return 0, false, nil
	}
	v, err := strconv.ParseFloat(raw, 64)
	if err != nil || math.IsNaN(v) || math.IsInf(v, 0) {
		return 0, true, errors.New(name + " must be a number")
	}
	return v, true, nil
}

// parseNearbyQuery reads ?lat=&lon=&radius_km= and checks their ranges.
func parseNearbyQuery(c *gin.Context) (nearbyQuery, error) {
	q := nearbyQuery{RadiusKm: DefaultNearbyRadiusKm}

	lat, ok, err := parseFloatParam(c, "lat")
	if err != nil {
		return q, err
	}
	if !ok || lat < -90 || lat > 90 {
		return q, errors.New("lat is required and must be between -90 and 90")
	}
	lon, ok, err := parseFloatParam(c, "lon")
	if err != nil {
		return q, err
	}
	if !ok || lon < -180 || lon > 180 {
		return q, errors.New("lon is required and must be between -180 and 180")
	}
	radius, ok, err := parseFloatParam(c, "radius_km")
	if err != nil {
		return q, err
	}
	if ok {
		if radius <= 0 || radius > MaxNearbyRadiusKm {
			return q, errors.New("radius_km must be more than 0 and at most 200")
		}
		q.RadiusKm = radius
	}

	q.Lat, q.Lon = lat, lon
	return q, nil
}

// GetNearbyBeaches handles GET /api/beaches/nearby?lat=2.04&lon=45.34&radius_km=30
// and returns only the beaches within that radius, closest first, with live tides.
func GetNearbyBeaches(c *gin.Context) {
	q, err := parseNearbyQuery(c)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	beaches, err := repository.GetBeachesNear(q.Lat, q.Lon, q.RadiusKm, MaxNearbyResults)
	if err != nil {
		log.Printf("nearby beaches: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve beaches"})
		return
	}

	apiKey := worldTidesAPIKey()
	response := make([]dto.NearbyBeachDTO, 0, len(beaches))
	for _, b := range beaches {
		response = append(response, dto.NearbyBeachDTO{
			BeachResponseDTO: buildBeachResponse(b.Beach, apiKey),
			DistanceKm:       math.Round(b.DistanceKm*10) / 10,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"radius_km": q.RadiusKm,
		"beaches":   response,
	})
}
