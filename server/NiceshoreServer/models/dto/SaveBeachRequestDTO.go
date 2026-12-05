package dto

// The user comes from the access token, so only the beach is sent.
type SaveBeachRequestDTO struct {
	BeachID string `json:"beach_id" binding:"required,uuid"`
}
