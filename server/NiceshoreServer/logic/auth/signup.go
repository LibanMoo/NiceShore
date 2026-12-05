package auth

import (
	"errors"
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/database/postgres"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/repository"
	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/utils"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type SignupRequest struct {
	FullName string `json:"full_name" binding:"required,min=2,max=255"`
	Email    string `json:"email" binding:"required,email,max=255"`
	Password string `json:"password" binding:"required,min=8,max=72"`
	Dob      string `json:"dob" binding:"required"` // YYYY-MM-DD
}

func Signup(c *gin.Context) {
	var request SignupRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	email := normalizeEmail(request.Email)

	dob, err := time.Parse(time.DateOnly, request.Dob)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "dob must be a date in the format YYYY-MM-DD"})
		return
	}
	if dob.After(time.Now()) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "dob can't be in the future"})
		return
	}

	// Check if the email is already registered
	_, err = repository.GetUserByEmail(email)
	if err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Email is already registered"})
		return
	}
	if !errors.Is(err, gorm.ErrRecordNotFound) {
		log.Printf("signup: looking up email: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Something went wrong, please try again"})
		return
	}

	hashedPassword, err := utils.HashPassword(request.Password)
	if err != nil {
		log.Printf("signup: hashing password: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
		return
	}

	user := models.User{
		FullName: strings.TrimSpace(request.FullName),
		Email:    email,
		Password: hashedPassword,
		Dob:      dob,
	}

	// Create the user and give them the "user" role together: if either step
	// fails, neither is saved.
	err = postgres.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&user).Error; err != nil {
			return err
		}
		return utils.AssignRole(tx, user.ID, "user")
	})
	if err != nil {
		log.Printf("signup: creating user: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
		return
	}

	// Sign the new user in straight away.
	response, err := tokenResponse(user.ID)
	if err != nil {
		log.Printf("signup: creating tokens: %v", err)
		c.JSON(http.StatusCreated, gin.H{
			"message": "User created, please log in",
			"user":    userResponse(&user),
		})
		return
	}
	response["message"] = "User created successfully"
	response["user"] = userResponse(&user)

	c.JSON(http.StatusCreated, response)
}
