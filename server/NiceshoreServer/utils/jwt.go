package utils

import (
	"errors"
	"os"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

// AccessTokenTTL is how long an access token works. It is short on purpose:
// the app uses the refresh token to get a new one.
const AccessTokenTTL = 15 * time.Minute

func GenerateAccessToken(userID uuid.UUID) (string, error) {
	now := time.Now()
	claims := jwt.MapClaims{
		"user_id": userID.String(),
		"iat":     now.Unix(),
		"exp":     now.Add(AccessTokenTTL).Unix(),
		"jti":     uuid.NewString(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)

	return token.SignedString([]byte(os.Getenv("JWT_SECRET_KEY")))
}

// ValidateAccessToken checks the signature and expiry of an access token and
// returns the user ID inside it.
func ValidateAccessToken(tokenString string) (uuid.UUID, error) {
	claims, err := parseToken(tokenString, os.Getenv("JWT_SECRET_KEY"))
	if err != nil {
		return uuid.Nil, err
	}
	return UserIDFromClaims(claims)
}

// parseToken is shared by access and refresh tokens; only the secret differs.
func parseToken(tokenString, secret string) (jwt.MapClaims, error) {
	token, err := jwt.Parse(
		tokenString,
		func(*jwt.Token) (any, error) { return []byte(secret), nil },
		jwt.WithValidMethods([]string{jwt.SigningMethodHS256.Alg()}),
		jwt.WithExpirationRequired(),
	)
	if err != nil {
		return nil, err
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok || !token.Valid {
		return nil, jwt.ErrTokenInvalidClaims
	}
	return claims, nil
}

func UserIDFromClaims(claims jwt.MapClaims) (uuid.UUID, error) {
	raw, ok := claims["user_id"].(string)
	if !ok {
		return uuid.Nil, errors.New("token has no user_id")
	}
	return uuid.Parse(raw)
}
