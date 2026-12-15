package Controller

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestReadBeach(t *testing.T) {
	gin.SetMode(gin.TestMode)

	tests := map[string]struct {
		body string
		ok   bool
	}{
		"only the required fields": {`{"name":"Liido","latitude":"2.0333","longitude":"45.35"}`, true},
		"all fields":               {`{"name":"Liido","latitude":"2.0333","longitude":"45.35","status":"closed","image_url":"https://example.com/a.jpg","timezone":"Africa/Mogadishu"}`, true},
		"no name":                  {`{"latitude":"2.0333","longitude":"45.35"}`, false},
		"blank name":               {`{"name":"   ","latitude":"2.0333","longitude":"45.35"}`, false},
		"latitude too big":         {`{"name":"Liido","latitude":"95","longitude":"45.35"}`, false},
		"longitude is text":        {`{"name":"Liido","latitude":"2.0333","longitude":"east"}`, false},
		"unknown status":           {`{"name":"Liido","latitude":"2.0333","longitude":"45.35","status":"maybe"}`, false},
		"image is no link":         {`{"name":"Liido","latitude":"2.0333","longitude":"45.35","image_url":"javascript:alert(1)"}`, false},
		"unknown timezone":         {`{"name":"Liido","latitude":"2.0333","longitude":"45.35","timezone":"Mars/Base"}`, false},
	}

	for name, tt := range tests {
		t.Run(name, func(t *testing.T) {
			w := httptest.NewRecorder()
			c, _ := gin.CreateTestContext(w)
			c.Request = httptest.NewRequest(http.MethodPost, "/", strings.NewReader(tt.body))

			beach, ok := readBeach(c)
			if ok != tt.ok {
				t.Fatalf("ok = %v, want %v (response: %s)", ok, tt.ok, w.Body)
			}
			if !ok {
				if w.Code != http.StatusBadRequest {
					t.Errorf("status = %d, want 400", w.Code)
				}
				return
			}
			if beach.Status == "" || beach.Timezone == "" {
				t.Errorf("status %q and timezone %q should have defaults", beach.Status, beach.Timezone)
			}
		})
	}
}
