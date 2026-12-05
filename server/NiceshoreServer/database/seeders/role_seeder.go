package seeders

import (
	"fmt"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
	"gorm.io/gorm"
)

func SeedRoles(db *gorm.DB) error {
	for _, name := range []string{"user", "moderator", "admin", "super_admin"} {
		role := models.Role{Name: name}
		if err := db.Where("name = ?", name).FirstOrCreate(&role).Error; err != nil {
			return fmt.Errorf("seed role %q: %w", name, err)
		}
	}
	return nil
}
