package Controller

import (
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestParseNearbyQuery(t *testing.T) {
	gin.SetMode(gin.TestMode)
	cases := []struct {
		query      string
		wantErr    bool
		wantRadius float64
	}{
		{"lat=2.04&lon=45.34", false, DefaultNearbyRadiusKm},
		{"lat=2.04&lon=45.34&radius_km=100", false, 100},
		{"lat=0&lon=0", false, DefaultNearbyRadiusKm}, // the equator is a real place
		{"lon=45.34", true, 0},
		{"lat=91&lon=45.34", true, 0},
		{"lat=2&lon=181", true, 0},
		{"lat=abc&lon=45", true, 0},
		{"lat=NaN&lon=45", true, 0},
		{"lat=2&lon=45&radius_km=0", true, 0},
		{"lat=2&lon=45&radius_km=500", true, 0},
	}
	for _, tc := range cases {
		c, _ := gin.CreateTestContext(httptest.NewRecorder())
		c.Request = httptest.NewRequest("GET", "/api/beaches/nearby?"+tc.query, nil)
		q, err := parseNearbyQuery(c)
		if (err != nil) != tc.wantErr {
			t.Errorf("%s: err = %v, wantErr %v", tc.query, err, tc.wantErr)
			continue
		}
		if !tc.wantErr && q.RadiusKm != tc.wantRadius {
			t.Errorf("%s: radius = %v, want %v", tc.query, q.RadiusKm, tc.wantRadius)
		}
	}
}
