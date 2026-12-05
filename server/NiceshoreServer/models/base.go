package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type BaseModel struct {
	CreatedAt time.Time
	UpdatedAt time.Time
	DeletedAt gorm.DeletedAt `gorm:"index"`
	CreatedBy *uuid.UUID     `gorm:"type:uuid"`
	UpdatedBy *uuid.UUID     `gorm:"type:uuid"`
}
