package Controller

import (
	"testing"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/models"
)

func TestBeachTimezone(t *testing.T) {
	cases := map[string]string{
		"":               "Africa/Mogadishu", // not set → default
		"Not/AZone":      "Africa/Mogadishu", // invalid → default
		"Africa/Nairobi": "Africa/Nairobi",
		"Europe/London":  "Europe/London",
	}
	for stored, want := range cases {
		if got := beachTimezone(models.Beach{Timezone: stored}); got != want {
			t.Errorf("beachTimezone(%q) = %q, want %q", stored, got, want)
		}
	}
}
