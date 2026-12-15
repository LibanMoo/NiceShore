package Controller

import (
	"errors"
	"log"
	"net/http"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models/dto"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/repository"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/services"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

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
