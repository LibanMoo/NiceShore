package services

import (
	"encoding/json"
	"fmt"
	"strings"
	"testing"
	"time"
)

// tidesFrom builds a WorldTidesResponse the same way the real API reply is
// decoded: from JSON. Each reading is (minutes from now, height in metres).
func tidesFrom(t *testing.T, readings ...[2]float64) *WorldTidesResponse {
	t.Helper()
	now := time.Now()
	parts := make([]string, 0, len(readings))
	for _, r := range readings {
		at := now.Add(time.Duration(r[0]) * time.Minute).UTC().Format(time.RFC3339)
		parts = append(parts, fmt.Sprintf(`{"date":%q,"height":%g}`, at, r[1]))
	}
	body := `{"status":200,"heights":[` + strings.Join(parts, ",") + `],"extremes":[]}`

	var tides WorldTidesResponse
	if err := json.Unmarshal([]byte(body), &tides); err != nil {
		t.Fatalf("building test tides: %v", err)
	}
	return &tides
}

func TestWorldTidesTimeUnmarshal(t *testing.T) {
	cases := []struct {
		name    string
		input   string
		want    time.Time
		wantErr bool
	}{
		{"RFC3339", `"2026-12-10T09:30:00Z"`, time.Date(2026, 12, 10, 9, 30, 0, 0, time.UTC), false},
		{"RFC3339 with offset", `"2026-12-10T12:30:00+03:00"`, time.Date(2026, 12, 10, 9, 30, 0, 0, time.UTC), false},
		{"WorldTides short format", `"2026-12-10T12:30+0300"`, time.Date(2026, 12, 10, 9, 30, 0, 0, time.UTC), false},
		{"not a date", `"yesterday"`, time.Time{}, true},
		{"empty", `""`, time.Time{}, true},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			var got WorldTidesTime
			err := got.UnmarshalJSON([]byte(tc.input))
			if (err != nil) != tc.wantErr {
				t.Fatalf("err = %v, wantErr %v", err, tc.wantErr)
			}
			if !tc.wantErr && !got.Time.Equal(tc.want) {
				t.Errorf("got %v, want %v", got.Time, tc.want)
			}
		})
	}
}

func TestGetCurrentTide(t *testing.T) {
	t.Run("picks the reading closest to now", func(t *testing.T) {
		tides := tidesFrom(t, [2]float64{-60, 1.0}, [2]float64{-10, 1.2}, [2]float64{30, 1.5})
		got, err := GetCurrentTide(tides, "Africa/Mogadishu")
		if err != nil {
			t.Fatal(err)
		}
		if got.Height != 1.2 {
			t.Errorf("height = %v, want 1.2 (the reading 10 minutes ago)", got.Height)
		}
		if got.Date.Location().String() != "Africa/Mogadishu" {
			t.Errorf("date is in %v, want the beach timezone", got.Date.Location())
		}
	})

	t.Run("errors", func(t *testing.T) {
		if _, err := GetCurrentTide(nil, "UTC"); err == nil {
			t.Error("nil tides: want an error")
		}
		if _, err := GetCurrentTide(&WorldTidesResponse{}, "UTC"); err == nil {
			t.Error("no heights: want an error")
		}
		if _, err := GetCurrentTide(tidesFrom(t, [2]float64{0, 1}), "Not/AZone"); err == nil {
			t.Error("bad timezone: want an error")
		}
	})
}

func TestPredictTideDirection(t *testing.T) {
	cases := []struct {
		name      string
		next      float64 // height 30 minutes from now; the current reading is 1.00 m
		direction string
	}{
		{"rising", 1.20, "rising"},
		{"falling", 0.80, "falling"},
		{"slack: tiny rise", 1.02, "slack"},
		{"slack: tiny fall", 0.98, "slack"},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			tides := tidesFrom(t, [2]float64{-60, 0.5}, [2]float64{-5, 1.0}, [2]float64{30, tc.next})
			got, err := PredictTideDirection(tides, "UTC")
			if err != nil {
				t.Fatal(err)
			}
			if got.Direction != tc.direction {
				t.Errorf("direction = %q, want %q", got.Direction, tc.direction)
			}
			if got.CurrentHeight != 1.0 || got.UpcomingHeight != tc.next {
				t.Errorf("heights = %v → %v, want 1 → %v", got.CurrentHeight, got.UpcomingHeight, tc.next)
			}
		})
	}

	t.Run("errors", func(t *testing.T) {
		if _, err := PredictTideDirection(tidesFrom(t, [2]float64{0, 1}), "UTC"); err == nil {
			t.Error("one reading: want an error")
		}
		if _, err := PredictTideDirection(tidesFrom(t, [2]float64{10, 1}, [2]float64{20, 2}), "UTC"); err == nil {
			t.Error("all readings in the future: want an error")
		}
		if _, err := PredictTideDirection(tidesFrom(t, [2]float64{-20, 1}, [2]float64{-10, 2}), "UTC"); err == nil {
			t.Error("all readings in the past: want an error")
		}
		if _, err := PredictTideDirection(tidesFrom(t, [2]float64{-5, 1}, [2]float64{5, 2}), "Not/AZone"); err == nil {
			t.Error("bad timezone: want an error")
		}
	})
}

func TestGetTidesUsesFreshCache(t *testing.T) {
	cached := tidesFrom(t, [2]float64{0, 1.5})
	key := "1.5,2.5"

	tideCacheMu.Lock()
	tideCache[key] = cachedTides{data: cached, fetchedAt: time.Now()}
	tideCacheMu.Unlock()
	t.Cleanup(func() {
		tideCacheMu.Lock()
		delete(tideCache, key)
		tideCacheMu.Unlock()
	})

	// A fresh cache entry must be returned without calling WorldTides
	// (the empty API key would make a real call fail).
	got, err := GetTides("1.5", "2.5", "")
	if err != nil {
		t.Fatalf("want the cached tides, got error: %v", err)
	}
	if got != cached {
		t.Error("did not return the cached tides")
	}
}
