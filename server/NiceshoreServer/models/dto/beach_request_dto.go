package dto

// CreatedBy / UpdatedBy are no longer sent by the client: the server takes
// them from the signed-in user's access token.
type BeachRequestDTO struct {
	Name        string `json:"name" binding:"required"`
	Description string `json:"description"`
	Longitude   string `json:"longitude" binding:"required,longitude"`
	Latitude    string `json:"latitude" binding:"required,latitude"`
	Status      string `json:"status"`
	ImageURL    string `json:"image_url"`
	Timezone    string `json:"timezone"`
}
