package Controller

import (
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/middleware"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models/dto"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/repository"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// These handlers change beaches. The routes only let admins reach them.

// readBeach reads and checks the beach in the request body. When something is
// wrong it sends the error response itself and returns false.
func readBeach(c *gin.Context) (*models.Beach, bool) {
	var request dto.BeachRequestDTO
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return nil, false
	}

	name := strings.TrimSpace(request.Name)
	if name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "The beach needs a name"})
		return nil, false
	}

	status := request.Status
	if status == "" {
		status = "open"
	}

	timezone := request.Timezone
	if timezone == "" {
		timezone = DefaultTimezone
	}
	if _, err := time.LoadLocation(timezone); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid timezone: use an IANA name such as Africa/Mogadishu",
		})
		return nil, false
	}

	return &models.Beach{
		Name:        name,
		Description: strings.TrimSpace(request.Description),
		Longitude:   request.Longitude,
		Latitude:    request.Latitude,
		Status:      status,
		ImageURL:    request.ImageURL,
		Timezone:    timezone,
	}, true
}

// CreateBeach handles POST /api/beaches/create.
func CreateBeach(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not signed in"})
		return
	}

	beach, ok := readBeach(c)
	if !ok {
		return
	}
	beach.CreatedBy = userID
	beach.UpdatedBy = userID

	if err := repository.CreateBeach(beach); err != nil {
		log.Printf("create beach: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create beach"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"beach": beach})
}

// UpdateBeach handles PUT /api/beaches/:id. The body is the whole beach, so a
// field that is left out is cleared.
func UpdateBeach(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not signed in"})
		return
	}

	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid beach ID"})
		return
	}

	beach, ok := readBeach(c)
	if !ok {
		return
	}
	beach.UpdatedBy = userID

	found, err := repository.UpdateBeach(id, beach)
	if err != nil {
		log.Printf("update beach %s: %v", id, err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update beach"})
		return
	}
	if !found {
		c.JSON(http.StatusNotFound, gin.H{"error": "Beach not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Beach updated"})
}

// DeleteBeach handles DELETE /api/beaches/:id. The database also removes the
// beach from every user's saved list (ON DELETE CASCADE).
func DeleteBeach(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid beach ID"})
		return
	}

	found, err := repository.DeleteBeach(id)
	if err != nil {
		log.Printf("delete beach %s: %v", id, err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete beach"})
		return
	}
	if !found {
		c.JSON(http.StatusNotFound, gin.H{"error": "Beach not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Beach deleted"})
}
