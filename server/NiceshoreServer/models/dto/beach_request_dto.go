package dto

// BeachRequestDTO is the body for creating and editing a beach.
// CreatedBy / UpdatedBy are not sent by the client: the server takes them
// from the signed-in user's access token.
type BeachRequestDTO struct {
	Name        string `json:"name" binding:"required,max=255"`
	Description string `json:"description" binding:"max=2000"`
	Longitude   string `json:"longitude" binding:"required,longitude"`
	Latitude    string `json:"latitude" binding:"required,latitude"`
	Status      string `json:"status" binding:"omitempty,oneof=open closed"`
	ImageURL    string `json:"image_url" binding:"omitempty,http_url,max=255"`
	Timezone    string `json:"timezone"`
}
