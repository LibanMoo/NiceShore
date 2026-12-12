package seeders

import (
	"fmt"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
	"gorm.io/gorm"
)

func SeedPermissions(db *gorm.DB) error {
	names := []string{
		"create_report",
		"edit_own_report",
		"delete_own_report",
		"edit_any_report",
		"delete_any_report",
		"manage_users",
		"ban_users",
		"manage_roles",
		"manage_permissions",
	}

	for _, name := range names {
		permission := models.Permission{Name: name}
		if err := db.Where("name = ?", name).FirstOrCreate(&permission).Error; err != nil {
			return fmt.Errorf("seed permission %q: %w", name, err)
		}
	}
	return nil
}
