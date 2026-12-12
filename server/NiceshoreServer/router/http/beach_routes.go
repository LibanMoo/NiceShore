package http

import (
	Controller "github.com/LibanMoo/NiceShore/server/NiceshoreServer/logic/Controller"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/middleware"
	"github.com/gin-gonic/gin"
)

func BeachRoutes(api *gin.RouterGroup) {
	// Every beach route needs a signed-in user (each one spends WorldTides credits).
	beaches := api.Group("/beaches", middleware.RequireAuth())
	{
		beaches.GET("/getAllBeaches", Controller.GetAllBeaches)
		beaches.GET("/getbeach/:id", Controller.GetBeachInfo)
		beaches.GET("/nearby", Controller.GetNearbyBeaches)

		// Only admins may add beaches.
		beaches.POST("/create", middleware.RequireRole("admin", "super_admin"), Controller.CreateBeach)
	}
}
