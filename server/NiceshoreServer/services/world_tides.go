package services

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"sync"
	"time"
)

type WorldTidesResponse struct {
	Status int    `json:"status"`
	Error  string `json:"error"`

	Heights []struct {
		Date   WorldTidesTime `json:"date"`
		Height float64        `json:"height"`
	} `json:"heights"`

	Extremes []struct {
		Date   WorldTidesTime `json:"date"`
		Height float64        `json:"height"`
		Type   string         `json:"type"`
	} `json:"extremes"`
}

type WorldTidesTime struct {
	time.Time
}

type TidePrediction struct {
	Direction      string    `json:"direction"`
	CurrentHeight  float64   `json:"current_height"`
	CurrentTime    time.Time `json:"current_time"`
	UpcomingHeight float64   `json:"upcoming_height"`
	UpcomingTime   time.Time `json:"upcoming_time"`
	Change         float64   `json:"change"`
}

func (t *WorldTidesTime) UnmarshalJSON(data []byte) error {
	value := strings.Trim(string(data), `"`)

	formats := []string{
		time.RFC3339,
		"2006-01-02T15:04-0700",
	}

	for _, format := range formats {
		parsed, err := time.Parse(format, value)
		if err == nil {
			t.Time = parsed
			return nil
		}
	}

	return fmt.Errorf("invalid WorldTides date: %s", value)
}

type CurrentTideResponse struct {
	Date   time.Time `json:"date"`
	Height float64   `json:"height"`
}

// httpClient gives up after 10 seconds, so a slow WorldTides can't hang our requests.
var httpClient = &http.Client{Timeout: 10 * time.Second}

// Tides are predictions that don't change from minute to minute, so each
// location is fetched at most once per tideCacheTTL.
const tideCacheTTL = 30 * time.Minute

type cachedTides struct {
	data      *WorldTidesResponse
	fetchedAt time.Time
}

var (
	tideCacheMu sync.Mutex
	tideCache   = make(map[string]cachedTides)
)

// GetTides returns tide data for a location, from the cache when it is fresh.
func GetTides(latitude, longitude, apiKey string) (*WorldTidesResponse, error) {
	key := latitude + "," + longitude

	tideCacheMu.Lock()
	entry, found := tideCache[key]
	tideCacheMu.Unlock()

	if found && time.Since(entry.fetchedAt) < tideCacheTTL {
		return entry.data, nil
	}

	data, err := fetchTides(latitude, longitude, apiKey)
	if err != nil {
		return nil, err
	}

	tideCacheMu.Lock()
	tideCache[key] = cachedTides{data: data, fetchedAt: time.Now()}
	tideCacheMu.Unlock()

	return data, nil
}

func fetchTides(latitude, longitude, apiKey string) (*WorldTidesResponse, error) {
	// Start an hour ago so there is always a reading in the past (needed for the
	// "current" tide) and cover a day ahead so the cached data stays usable.
	start := time.Now().Add(-time.Hour)

	params := url.Values{}
	params.Set("heights", "")
	params.Set("extremes", "")
	params.Set("lat", latitude)
	params.Set("lon", longitude)
	params.Set("datum", "CD")
	params.Set("start", strconv.FormatInt(start.Unix(), 10))
	params.Set("length", strconv.Itoa(int((24 * time.Hour).Seconds())))
	params.Set("key", apiKey)

	resp, err := httpClient.Get("https://www.worldtides.info/api/v3?" + params.Encode())
	if err != nil {
		// A *url.Error message contains the full URL, API key included.
		// Keep only the underlying cause so the key never ends up in logs or responses.
		var urlErr *url.Error
		if errors.As(err, &urlErr) {
			err = urlErr.Err
		}
		return nil, fmt.Errorf("failed to call WorldTides: %w", err)
	}

	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("WorldTides HTTP error: %d", resp.StatusCode)
	}

	var data WorldTidesResponse

	if err := json.NewDecoder(resp.Body).Decode(&data); err != nil {
		return nil, fmt.Errorf("failed to decode WorldTides response: %w", err)
	}

	if data.Status != 200 {
		return nil, fmt.Errorf("WorldTides API error: %s", data.Error)
	}

	return &data, nil
}

func GetCurrentTide(tides *WorldTidesResponse, timezone string) (*CurrentTideResponse, error) {
	if tides == nil || len(tides.Heights) == 0 {
		return nil, fmt.Errorf("no tide heights available")
	}
	loc, err := time.LoadLocation(timezone)
	if err != nil {
		return nil, fmt.Errorf("invalid timezone: %w", err)
	}

	// Get the current time in the beach's timezone.
	now := time.Now().In(loc)

	closestHeight := tides.Heights[0]
	smallestDifference := now.Sub(closestHeight.Date.Time).Abs()

	for _, height := range tides.Heights[1:] {
		difference := now.Sub(height.Date.Time).Abs()

		if difference < smallestDifference {
			smallestDifference = difference
			closestHeight = height
		}
	}

	return &CurrentTideResponse{
		Date:   closestHeight.Date.Time.In(loc),
		Height: closestHeight.Height,
	}, nil
}

func PredictTideDirection(
	tides *WorldTidesResponse,
	timezone string,
) (*TidePrediction, error) {

	if tides == nil || len(tides.Heights) < 2 {
		return nil, fmt.Errorf("not enough tide data")
	}

	loc, err := time.LoadLocation(timezone)
	if err != nil {
		return nil, fmt.Errorf("invalid timezone: %w", err)
	}

	now := time.Now().In(loc)

	// Find the latest tide measurement that has already happened.
	currentIndex := -1

	for i, height := range tides.Heights {
		tideTime := height.Date.Time.In(loc)

		if !tideTime.After(now) {
			currentIndex = i
		} else {
			break
		}
	}

	// We need a current measurement AND a future measurement.
	if currentIndex == -1 || currentIndex >= len(tides.Heights)-1 {
		return nil, fmt.Errorf("no upcoming tide data available")
	}

	current := tides.Heights[currentIndex]
	upcoming := tides.Heights[currentIndex+1]

	currentTime := current.Date.Time.In(loc)
	upcomingTime := upcoming.Date.Time.In(loc)

	change := upcoming.Height - current.Height

	// Difference in height.
	// Adjust this threshold depending on your WorldTides data interval.
	const slackThreshold = 0.03

	direction := "slack"

	if change > slackThreshold {
		direction = "rising"
	} else if change < -slackThreshold {
		direction = "falling"
	}

	return &TidePrediction{
		Direction:      direction,
		CurrentHeight:  current.Height,
		CurrentTime:    currentTime,
		UpcomingHeight: upcoming.Height,
		UpcomingTime:   upcomingTime,
		Change:         change,
	}, nil
}
