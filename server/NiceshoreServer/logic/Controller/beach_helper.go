package Controller

import (
	"log"
	"os"
	"time"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models/dto"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/services"
)

// DefaultTimezone is used for beaches that have no (valid) timezone stored.
const DefaultTimezone = "Africa/Mogadishu"

func worldTidesAPIKey() string {
	return os.Getenv("WORLD_TIDES_API_KEY")
}

func beachTimezone(beach models.Beach) string {
	if beach.Timezone == "" {
		return DefaultTimezone
	}
	if _, err := time.LoadLocation(beach.Timezone); err != nil {
		log.Printf("beach %s has invalid timezone %q, using %s", beach.ID, beach.Timezone, DefaultTimezone)
		return DefaultTimezone
	}
	return beach.Timezone
}

// buildBeachResponse turns a beach into its API shape with live tide data.
// It never fails: when tides can't be loaded, the tide fields are null and
// the beach is still returned, so one bad beach can't break a whole list.
func buildBeachResponse(beach models.Beach, apiKey string) dto.BeachResponseDTO {
	timezone := beachTimezone(beach)

	response := dto.BeachResponseDTO{
		ID:          beach.ID,
		Name:        beach.Name,
		Description: beach.Description,
		Latitude:    beach.Latitude,
		Longitude:   beach.Longitude,
		Status:      beach.Status,
		ImageURL:    beach.ImageURL,
		Timezone:    timezone,
	}

	tides, err := services.GetTides(beach.Latitude, beach.Longitude, apiKey)
	if err != nil {
		log.Printf("tides unavailable for %s: %v", beach.Name, err)
		return response
	}

	if current, err := services.GetCurrentTide(tides, timezone); err != nil {
		log.Printf("current tide for %s: %v", beach.Name, err)
	} else {
		response.CurrentTide = &dto.CurrentTideDTO{
			Date:   current.Date,
			Height: current.Height,
		}
	}

	if prediction, err := services.PredictTideDirection(tides, timezone); err != nil {
		log.Printf("tide prediction for %s: %v", beach.Name, err)
	} else {
		response.TidePrediction = &dto.TidePredictionDTO{
			Direction:      prediction.Direction,
			CurrentHeight:  prediction.CurrentHeight,
			CurrentTime:    prediction.CurrentTime,
			UpcomingHeight: prediction.UpcomingHeight,
			UpcomingTime:   prediction.UpcomingTime,
			Change:         prediction.Change,
		}
	}

	return response
}
