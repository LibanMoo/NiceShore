package Controller

import (
	"errors"
	"log"
	"net/http"
	"time"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/middleware"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models/dto"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/repository"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/services"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

func CreateBeach(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not signed in"})
		return
	}

	var request dto.BeachRequestDTO
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	timezone := request.Timezone
	if timezone == "" {
		timezone = DefaultTimezone
	}
	if _, err := time.LoadLocation(timezone); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid timezone: use an IANA name such as Africa/Mogadishu",
		})
		return
	}

	beach := &models.Beach{
		Name:        request.Name,
		Description: request.Description,
		Longitude:   request.Longitude,
		Latitude:    request.Latitude,
		Status:      request.Status,
		ImageURL:    request.ImageURL,
		Timezone:    timezone,
		CreatedBy:   userID,
		UpdatedBy:   userID,
	}

	if err := repository.CreateBeach(beach); err != nil {
		log.Printf("create beach: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create beach"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"beach": beach})
}

func GetBeachInfo(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid beach ID"})
		return
	}

	beach, err := repository.GetBeach(id)
	if errors.Is(err, gorm.ErrRecordNotFound) {
		c.JSON(http.StatusNotFound, gin.H{"error": "Beach not found"})
		return
	}
	if err != nil {
		log.Printf("get beach %s: %v", id, err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load beach"})
		return
	}

	apiKey := worldTidesAPIKey()

	// The details screen needs the full tide table for its chart, so here a
	// tide failure is an error. (This call is served from the cache that
	// buildBeachResponse below reuses.)
	tides, err := services.GetTides(beach.Latitude, beach.Longitude, apiKey)
	if err != nil {
		log.Printf("tides for beach %s: %v", beach.ID, err)
		c.JSON(http.StatusBadGateway, gin.H{"error": "Tide data is temporarily unavailable"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"beach": buildBeachResponse(*beach, apiKey),
		"tides": tides,
	})
}

func GetAllBeaches(c *gin.Context) {
	beaches, err := repository.GetAllBeaches()
	if err != nil {
		log.Printf("list beaches: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve beaches"})
		return
	}

	apiKey := worldTidesAPIKey()

	// make(..., 0, n) so an empty list is sent as [] rather than null.
	response := make([]dto.BeachResponseDTO, 0, len(beaches))
	for _, beach := range beaches {
		response = append(response, buildBeachResponse(beach, apiKey))
	}

	c.JSON(http.StatusOK, gin.H{"beaches": response})
}
