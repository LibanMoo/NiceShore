package auth

import (
	"log"
	"net/http"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models/dto"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/repository"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/utils"
	"github.com/gin-gonic/gin"
)

func Refresh(c *gin.Context) {
	var request dto.RefreshTokenRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 1. Signature and expiry.
	claims, err := utils.ValidateRefreshToken(request.RefreshToken)
	if err != nil {
		// Expired or forged: also remove any stored copy.
		_, _ = repository.DeleteRefreshToken(request.RefreshToken)
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid or expired refresh token"})
		return
	}

	userID, err := utils.UserIDFromClaims(claims)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid refresh token"})
		return
	}

	// 2. Use the token up. Deleting it and checking that a row was really
	// deleted is a single step in the database, so two requests with the same
	// token can't both succeed.
	consumed, err := repository.DeleteRefreshToken(request.RefreshToken)
	if err != nil {
		log.Printf("refresh: deleting token: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Something went wrong, please try again"})
		return
	}
	if !consumed {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Refresh token has already been used or revoked"})
		return
	}

	// 3. The user must still exist.
	if _, err := repository.GetUserByID(userID); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	// 4. New pair.
	response, err := tokenResponse(userID)
	if err != nil {
		log.Printf("refresh: creating tokens: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to refresh session"})
		return
	}

	c.JSON(http.StatusOK, response)
}
