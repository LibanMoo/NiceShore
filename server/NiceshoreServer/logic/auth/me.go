package auth

import (
	"errors"
	"log"
	"net/http"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/middleware"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/repository"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// Me handles GET /api/auth/me: the signed-in user and their roles. The apps use
// the roles to decide whether to show admin pages. The server still checks the
// role on every admin request.
func Me(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not signed in"})
		return
	}

	user, err := repository.GetUserByID(userID)
	if errors.Is(err, gorm.ErrRecordNotFound) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}
	if err != nil {
		log.Printf("me: loading user: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load your account"})
		return
	}

	roles, err := repository.GetUserRoles(userID)
	if err != nil {
		log.Printf("me: loading roles: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load your account"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"user": userResponse(user), "roles": roles})
}
