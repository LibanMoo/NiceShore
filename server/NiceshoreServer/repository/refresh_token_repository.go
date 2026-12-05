package repository

import (
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/database/postgres"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
)

func CreateRefreshToken(token *models.RefreshToken) error {
	return postgres.DB.Create(token).Error
}

// DeleteRefreshToken removes a stored refresh token. It reports whether a row
// was actually deleted, so the caller can tell a valid token from one that was
// already used or never existed.
func DeleteRefreshToken(token string) (bool, error) {
	result := postgres.DB.Where("token = ?", token).Delete(&models.RefreshToken{})
	return result.RowsAffected > 0, result.Error
}
