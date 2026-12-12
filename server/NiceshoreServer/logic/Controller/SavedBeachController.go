package Controller

import (
	"errors"
	"log"
	"net/http"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/middleware"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models/dto"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/repository"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

func SaveBeach(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not signed in"})
		return
	}

	var request dto.SaveBeachRequestDTO
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	beachID, err := uuid.Parse(request.BeachID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid beach ID"})
		return
	}

	if _, err := repository.GetBeach(beachID); err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Beach not found"})
			return
		}
		log.Printf("save beach: loading beach %s: %v", beachID, err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save beach"})
		return
	}

	saved, err := repository.IsBeachSaved(userID, beachID)
	if err != nil {
		log.Printf("save beach: checking saved: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to check saved beach"})
		return
	}
	if saved {
		c.JSON(http.StatusConflict, gin.H{"error": "Beach is already saved"})
		return
	}

	savedBeach := &models.SavedBeach{UserID: userID, BeachID: beachID}
	if err := repository.SaveBeach(savedBeach); err != nil {
		log.Printf("save beach: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save beach"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":     "Beach saved successfully",
		"saved_beach": savedBeach,
	})
}

func GetSavedBeaches(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not signed in"})
		return
	}

	beaches, err := repository.GetSavedBeaches(userID)
	if err != nil {
		log.Printf("list saved beaches: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve saved beaches"})
		return
	}

	apiKey := worldTidesAPIKey()

	response := make([]dto.SavedBeachResponseDTO, 0, len(beaches))
	for _, beach := range beaches {
		response = append(response, buildBeachResponse(beach, apiKey))
	}

	c.JSON(http.StatusOK, gin.H{"beaches": response})
}

func RemoveSavedBeach(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not signed in"})
		return
	}

	beachID, err := uuid.Parse(c.Param("beachId"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid beach ID"})
		return
	}

	removed, err := repository.RemoveSavedBeach(userID, beachID)
	if err != nil {
		log.Printf("remove saved beach: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to remove saved beach"})
		return
	}
	if !removed {
		c.JSON(http.StatusNotFound, gin.H{"error": "Beach is not in your saved beaches"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Beach removed from saved beaches"})
}
