package auth

import (
	"testing"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
	"github.com/google/uuid"
)

func TestNormalizeEmail(t *testing.T) {
	cases := map[string]string{
		"  Liban@Example.COM ": "liban@example.com",
		"already@lower.so":     "already@lower.so",
		"":                     "",
	}
	for in, want := range cases {
		if got := normalizeEmail(in); got != want {
			t.Errorf("normalizeEmail(%q) = %q, want %q", in, got, want)
		}
	}
}

func TestUserResponseHidesPassword(t *testing.T) {
	user := &models.User{ID: uuid.New(), FullName: "Test User", Email: "test@example.com", Password: "$2a$14$secret-hash"}
	got := userResponse(user)

	if _, found := got["password"]; found {
		t.Error("the password hash must never be sent to the client")
	}
	if len(got) != 3 || got["email"] != user.Email || got["full_name"] != user.FullName || got["id"] != user.ID {
		t.Errorf("unexpected user response: %v", got)
	}
}
