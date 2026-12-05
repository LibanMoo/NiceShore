package config

import (
	"log"
	"os"
	"strings"

	"github.com/joho/godotenv"
)

// LoadEnv reads variables from a .env file when there is one. In production
// the variables usually come from the real environment instead, so a missing
// file is not an error.
func LoadEnv() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using the process environment")
	}
}

// RequireEnv stops the program at startup if any of the given variables is
// empty, so a missing secret is caught immediately instead of on some request.
func RequireEnv(keys ...string) {
	var missing []string
	for _, key := range keys {
		if os.Getenv(key) == "" {
			missing = append(missing, key)
		}
	}
	if len(missing) > 0 {
		log.Fatalf("Missing required environment variables: %s", strings.Join(missing, ", "))
	}
}
