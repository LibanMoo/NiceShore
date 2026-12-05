package utils

import (
	"os"
	"time"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/repository"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

const RefreshTokenTTL = 30 * 24 * time.Hour // 30 days

func GenerateRefreshToken(userID uuid.UUID) (string, error) {
	now := time.Now()
	expiresAt := now.Add(RefreshTokenTTL)

	claims := jwt.MapClaims{
		"user_id": userID.String(),
		"iat":     now.Unix(),
		"exp":     expiresAt.Unix(),
		"jti":     uuid.NewString(), // makes every token unique, even two made in the same second
	}

	tokenString, err := jwt.NewWithClaims(jwt.SigningMethodHS256, claims).
		SignedString([]byte(os.Getenv("JWT_REFRESH_SECRET_KEY")))
	if err != nil {
		return "", err
	}

	// Store the refresh token so it can be used once and revoked.
	err = repository.CreateRefreshToken(&models.RefreshToken{
		Token:     tokenString,
		UserID:    userID,
		ExpiresAt: expiresAt,
	})
	if err != nil {
		return "", err
	}

	return tokenString, nil
}

func ValidateRefreshToken(tokenString string) (jwt.MapClaims, error) {
	return parseToken(tokenString, os.Getenv("JWT_REFRESH_SECRET_KEY"))
}
