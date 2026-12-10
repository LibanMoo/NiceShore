package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/LibanMoo/NiceShore/server/NiceshoreServer/utils"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// newRouter returns a router with one protected route that echoes the signed-in user's ID.
func newRouter() *gin.Engine {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.GET("/private", RequireAuth(), func(c *gin.Context) {
		id, ok := CurrentUserID(c)
		if !ok {
			c.Status(http.StatusInternalServerError)
			return
		}
		c.String(http.StatusOK, id.String())
	})
	return r
}

func get(r *gin.Engine, authHeader string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(http.MethodGet, "/private", nil)
	if authHeader != "" {
		req.Header.Set("Authorization", authHeader)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	return w
}

func TestRequireAuth(t *testing.T) {
	t.Setenv("JWT_SECRET_KEY", "test-access-secret")
	r := newRouter()

	userID := uuid.New()
	token, err := utils.GenerateAccessToken(userID)
	if err != nil {
		t.Fatal(err)
	}

	t.Run("valid token lets the request through", func(t *testing.T) {
		w := get(r, "Bearer "+token)
		if w.Code != http.StatusOK {
			t.Fatalf("status = %d, want 200", w.Code)
		}
		if w.Body.String() != userID.String() {
			t.Errorf("handler saw user %q, want %q", w.Body.String(), userID)
		}
	})

	rejected := map[string]string{
		"no header":        "",
		"no Bearer prefix": token,
		"lowercase bearer": "bearer " + token,
		"Bearer only":      "Bearer ",
		"bad token":        "Bearer not-a-token",
	}
	for name, header := range rejected {
		t.Run(name, func(t *testing.T) {
			if w := get(r, header); w.Code != http.StatusUnauthorized {
				t.Errorf("status = %d, want 401", w.Code)
			}
		})
	}
}

func TestRequireRoleWithoutSignIn(t *testing.T) {
	// Without RequireAuth first there is no user, so RequireRole must refuse
	// before it ever asks the database about roles.
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.GET("/admin", RequireRole("admin"), func(c *gin.Context) { c.Status(http.StatusOK) })

	w := httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/admin", nil))
	if w.Code != http.StatusUnauthorized {
		t.Errorf("status = %d, want 401", w.Code)
	}
}

func TestCurrentUserIDWrongType(t *testing.T) {
	gin.SetMode(gin.TestMode)
	c, _ := gin.CreateTestContext(httptest.NewRecorder())
	c.Set(userIDKey, "not-a-uuid-value")
	if _, ok := CurrentUserID(c); ok {
		t.Error("a non-UUID value should not count as a signed-in user")
	}
}
