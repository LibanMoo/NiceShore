package seed

import (
	"log"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/database/seeders"
	"gorm.io/gorm"
)

func Seed(db *gorm.DB) error {
	if err := seeders.SeedPermissions(db); err != nil {
		return err
	}
	if err := seeders.SeedRoles(db); err != nil {
		return err
	}
	if err := seeders.SeedRolePermissions(db); err != nil {
		return err
	}

	log.Println("Database seeding completed")
	return nil
}
