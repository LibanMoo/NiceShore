package utils

import (
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

const (
	testAccessSecret  = "test-access-secret"
	testRefreshSecret = "test-refresh-secret"
)

func useTestSecrets(t *testing.T) {
	t.Setenv("JWT_SECRET_KEY", testAccessSecret)
	t.Setenv("JWT_REFRESH_SECRET_KEY", testRefreshSecret)
}

func signToken(t *testing.T, claims jwt.MapClaims, secret string) string {
	t.Helper()
	s, err := jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString([]byte(secret))
	if err != nil {
		t.Fatal(err)
	}
	return s
}

func TestAccessTokenRoundTrip(t *testing.T) {
	useTestSecrets(t)
	userID := uuid.New()

	token, err := GenerateAccessToken(userID)
	if err != nil {
		t.Fatal(err)
	}
	got, err := ValidateAccessToken(token)
	if err != nil {
		t.Fatalf("a fresh token should be valid: %v", err)
	}
	if got != userID {
		t.Errorf("user id = %v, want %v", got, userID)
	}
}

func TestAccessTokensAreUnique(t *testing.T) {
	useTestSecrets(t)
	userID := uuid.New()
	a, _ := GenerateAccessToken(userID)
	b, _ := GenerateAccessToken(userID)
	if a == b {
		t.Error("two tokens made in the same second should differ (jti)")
	}
}

func TestValidateAccessTokenRejects(t *testing.T) {
	useTestSecrets(t)
	userID := uuid.New().String()
	future := time.Now().Add(time.Hour).Unix()

	cases := map[string]string{
		"garbage":          "not-a-token",
		"empty":            "",
		"wrong secret":     signToken(t, jwt.MapClaims{"user_id": userID, "exp": future}, "someone-else"),
		"refresh token":    signToken(t, jwt.MapClaims{"user_id": userID, "exp": future}, testRefreshSecret),
		"expired":          signToken(t, jwt.MapClaims{"user_id": userID, "exp": time.Now().Add(-time.Minute).Unix()}, testAccessSecret),
		"no expiry":        signToken(t, jwt.MapClaims{"user_id": userID}, testAccessSecret),
		"no user_id":       signToken(t, jwt.MapClaims{"exp": future}, testAccessSecret),
		"user_id not uuid": signToken(t, jwt.MapClaims{"user_id": "42", "exp": future}, testAccessSecret),
		"user_id not text": signToken(t, jwt.MapClaims{"user_id": 42, "exp": future}, testAccessSecret),
	}

	// alg "none" must never be accepted, even with otherwise good claims.
	none, err := jwt.NewWithClaims(jwt.SigningMethodNone, jwt.MapClaims{"user_id": userID, "exp": future}).
		SignedString(jwt.UnsafeAllowNoneSignatureType)
	if err != nil {
		t.Fatal(err)
	}
	cases["alg none"] = none

	for name, token := range cases {
		t.Run(name, func(t *testing.T) {
			if _, err := ValidateAccessToken(token); err == nil {
				t.Error("want an error, got a valid token")
			}
		})
	}
}

func TestValidateRefreshToken(t *testing.T) {
	useTestSecrets(t)
	userID := uuid.New()
	future := time.Now().Add(time.Hour).Unix()

	good := signToken(t, jwt.MapClaims{"user_id": userID.String(), "exp": future}, testRefreshSecret)
	claims, err := ValidateRefreshToken(good)
	if err != nil {
		t.Fatalf("want valid, got %v", err)
	}
	if got, _ := UserIDFromClaims(claims); got != userID {
		t.Errorf("user id = %v, want %v", got, userID)
	}

	// An access token must not work as a refresh token.
	access, _ := GenerateAccessToken(userID)
	if _, err := ValidateRefreshToken(access); err == nil {
		t.Error("an access token was accepted as a refresh token")
	}
}
