package http

import (
	Controller "github.com/LibanMoo/NiceShore/server/NiceshoreServer/logic/Controller"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/middleware"
	"github.com/gin-gonic/gin"
)

// The user is taken from the access token, never from the URL, so a user can
// only see and change their own saved beaches.
func SavedBeachRoutes(api *gin.RouterGroup) {
	saved := api.Group("/saved-beaches", middleware.RequireAuth())
	{
		saved.GET("", Controller.GetSavedBeaches)              // GET    /api/saved-beaches
		saved.POST("", Controller.SaveBeach)                   // POST   /api/saved-beaches  {"beach_id": "..."}
		saved.DELETE("/:beachId", Controller.RemoveSavedBeach) // DELETE /api/saved-beaches/:beachId
	}
}
