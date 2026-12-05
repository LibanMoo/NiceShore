package main

import (
	"log"
	"os"
	_ "time/tzdata" // embeds the timezone database so time.LoadLocation works on every machine

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/config"
	cmd "github.com/LibanMoo/NiceShore/server/NiceshoreServer/console/cmd/seed"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/database/postgres"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/router/http"

	"github.com/gin-gonic/gin"
)

func main() {
	config.LoadEnv()

	postgres.DBconn()

	// Handle seed command
	if len(os.Args) > 1 && os.Args[1] == "seed" {
		if err := cmd.Seed(postgres.DB); err != nil {
			log.Fatal(err)
		}
		return
	}

	config.RequireEnv("JWT_SECRET_KEY", "JWT_REFRESH_SECRET_KEY", "WORLD_TIDES_API_KEY")

	r := gin.Default()

	r.GET("/", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"message": "Beach safe API is running successfully",
		})
	})
	api := r.Group("/api")

	http.AuthRoutes(api)
	http.BeachRoutes(api)
	http.SavedBeachRoutes(api)

	if err := r.Run(":8080"); err != nil {
		log.Fatal(err)
	}
}
