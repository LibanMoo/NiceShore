package repository

import (
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/database/postgres"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
	"github.com/google/uuid"
)

func CreateUserRole(userRole *models.UserRole) error {
	return postgres.DB.Create(userRole).Error
}

func GetUserRoleByID(id uuid.UUID) (*models.UserRole, error) {
	var userRole models.UserRole
	err := postgres.DB.First(&userRole, id).Error
	return &userRole, err
}

func UpdateUserRole(userRole *models.UserRole) error {
	return postgres.DB.Save(userRole).Error
}

func DeleteUserRole(id uuid.UUID) error {
	return postgres.DB.Delete(&models.UserRole{}, id).Error
}

// UserHasRole reports whether the user has at least one of the given roles.
func UserHasRole(userID uuid.UUID, roleNames ...string) (bool, error) {
	var count int64

	err := postgres.DB.
		Table("user_roles").
		Joins("JOIN roles ON roles.id = user_roles.role_id").
		Where("user_roles.user_id = ? AND roles.name IN ?", userID, roleNames).
		Where("user_roles.deleted_at IS NULL AND roles.deleted_at IS NULL").
		Count(&count).Error

	return count > 0, err
}

// GetUserRoles returns the names of the user's roles, e.g. ["user", "super_admin"].
func GetUserRoles(userID uuid.UUID) ([]string, error) {
	roles := []string{}

	err := postgres.DB.
		Table("user_roles").
		Joins("JOIN roles ON roles.id = user_roles.role_id").
		Where("user_roles.user_id = ?", userID).
		Where("user_roles.deleted_at IS NULL AND roles.deleted_at IS NULL").
		Order("roles.name").
		Pluck("roles.name", &roles).Error

	return roles, err
}
