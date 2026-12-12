package utils

import (
	"strings"
	"testing"
)

func TestHashAndCheckPassword(t *testing.T) {
	hash, err := HashPassword("correct horse battery")
	if err != nil {
		t.Fatal(err)
	}
	if hash == "correct horse battery" || !strings.HasPrefix(hash, "$2") {
		t.Fatalf("hash %q doesn't look like bcrypt", hash)
	}
	if !CheckPasswordHash("correct horse battery", hash) {
		t.Error("the right password was rejected")
	}
	if CheckPasswordHash("correct horse battery ", hash) {
		t.Error("a different password was accepted")
	}
	if CheckPasswordHash("anything", "not-a-hash") {
		t.Error("a broken hash was accepted")
	}
}

func TestHashPasswordTooLong(t *testing.T) {
	// bcrypt only reads 72 bytes, so longer passwords are refused (the signup DTO also caps at 72).
	if _, err := HashPassword(strings.Repeat("a", 73)); err == nil {
		t.Error("want an error for a 73-byte password")
	}
}
