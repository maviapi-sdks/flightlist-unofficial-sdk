// Package flightlist is an unofficial FlightList API client.
//
// Cheap one-way flight search across any date range — fares, schedules, airlines and
// per-leg flight numbers, plus airport/IATA lookup. Mirrors flightlist.io search
// surface.
//
// Not affiliated with FlightList. Endpoint reference: https://maviapi.com/apis/flightlist
package flightlist

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

const (
	Version = "0.1.0"
	// DemoKey is the shared demo key a client uses when it is given no key.
	DemoKey = "mvk_test_playground_5f3c1a8d"
)

// Params are an endpoint's parameters by name. Those named in the endpoint's
// path go there, the rest in the query string.
type Params map[string]any

// Error is an error status answered by the API.
type Error struct {
	Status  int
	Code    string
	Message string
}

func (e *Error) Error() string { return fmt.Sprintf("%d %s: %s", e.Status, e.Code, e.Message) }

// Client calls the FlightList API. Its fields may be changed after New.
type Client struct {
	APIKey     string
	BaseURL    string
	HTTPClient *http.Client
}

// New returns a client. With an empty apiKey it uses the MAVIAPI_API_KEY
// environment variable, then the shared demo key.
func New(apiKey string) *Client {
	if apiKey == "" {
		apiKey = os.Getenv("MAVIAPI_API_KEY")
	}
	if apiKey == "" {
		apiKey = DemoKey
	}
	root := os.Getenv("MAVIAPI_BASE_URL")
	if root == "" {
		root = "https://api.maviapi.com"
	}
	return &Client{
		APIKey:     apiKey,
		BaseURL:    strings.TrimRight(root, "/") + "/v1/sites/flightlist",
		HTTPClient: &http.Client{Timeout: 120 * time.Second},
	}
}

// Airports: Look up airports/cities by name to get their IATA codes, with city, country, region,
// coordinates and timezone.
//
// Parameters:
//
//   - q (string, required): Airport or city name to search
//   - limit (integer): Page size
//   - offset (integer): Page offset
func (c *Client) Airports(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/airports", params, "q")
}

// AirportsV2: Look up every place the flight search accepts (airports, cities, states, countries,
// regions, continents) by name or code, with all the matches the source holds. Use
// `code` or `id` as fly_from/fly_to in /search-v2.
//
// Parameters:
//
//   - q (string, required): Place name or code to look up
//   - types (string): Only these place types (comma list of: airport, city,
//     subdivision, country, region, continent, autonomous_territory, tourist_region,
//     special, station, bus_station). Default: every type
//   - locale (string): Language for place names. One of: en-US, de-DE, fr-FR, es-ES,
//     it-IT, tr-TR, pt-PT, nl-NL, pl-PL, ru-RU
//   - limit (integer): Page size (max 200)
//   - offset (integer): Page offset into every match the source holds
func (c *Client) AirportsV2(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/airports-v2", params, "q")
}

// Search: Search one-way flights between two airports/cities across a date range: price,
// schedules, airlines, per-leg flight numbers and a booking link.
//
// Each successful request uses 25 credits.
//
// Parameters:
//
//   - fly_from (string, required): Origin IATA airport or city code
//   - fly_to (string, required): Destination IATA airport or city code
//   - date_from (string): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults
//     to 7 days out
//   - date_to (string): Latest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults to
//     date_from + 30 days
//   - curr (string): Currency code
//   - adults (integer): Number of adult passengers
//   - sort (string): Sort order. One of: price, duration, quality, date
//   - max_stopovers (integer): Maximum stopovers per itinerary
//   - limit (integer): Page size
//   - offset (integer): Page offset
func (c *Client) Search(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/search", params, "fly_from", "fly_to")
}

// SearchV2: Search flights across a date range, one way or return, to a destination or anywhere,
// with passengers and bags. Returns every itinerary the source holds for the query
// (about 1,000 one way and 2,000 return at most; narrow with dates, stops, price,
// cabin, airlines or one_per_city).
//
// Parameters:
//
//   - fly_from (string, required): Origin: IATA airport or city code, ISO country
//     code, or an `id` from /airports-v2 (comma list allowed; `city:LON` also
//     accepted)
//   - fly_to (string): Destination in the same forms as fly_from. Leave it out (or
//     send `anywhere`) to search every destination
//   - date_from (string): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults
//     to 7 days out; a past window rolls forward to today
//   - date_to (string): Latest departure date. Defaults to date_from + 30 days
//   - return_from (string): Earliest return date. Any return input makes it a return
//     trip
//   - return_to (string): Latest return date. Defaults to return_from
//   - nights_from (integer): Return trip: fewest nights at the destination (0-60)
//   - nights_to (integer): Return trip: most nights at the destination (up to 60)
//   - adults (integer): Adult passengers (1-9)
//   - children (integer): Child passengers (0-8)
//   - infants (integer): Infants on lap (at most one per adult)
//   - hold_bags (integer): Checked bags for the group (at most 2 per adult or child)
//   - hand_bags (integer): Cabin bags for the group (at most 1 per adult or child)
//   - cabin (string): Cabin class: M economy, W premium economy, C business, F first.
//     One of: M, W, C, F
//   - max_stopovers (integer): Most stops per direction (0 = direct only). One of: 0,
//     1, 2, 3, 4
//   - sort (string): Sort order. One of: price, quality, duration, date
//   - curr (string): Currency code
//   - price_to (integer): Maximum total price
//   - max_fly_duration (integer): Maximum flight time per direction, in hours (1-60)
//   - select_airlines (string): Only these airlines (comma-separated 2-character
//     codes)
//   - one_per_city (boolean): Keep only the cheapest itinerary per destination city:
//     the broad view of an anywhere search
//   - limit (integer): Page size (max 200). The source holds about 1,000 itineraries
//     one way and 2,000 return per query and has no paging of its own; narrow the
//     query to reach rows past that
//   - offset (integer): Page offset into the itineraries the source returned
func (c *Client) SearchV2(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/search-v2", params, "fly_from")
}

func (c *Client) get(ctx context.Context, path string, params Params, required ...string) (json.RawMessage, error) {
	for _, name := range required {
		if params[name] == nil {
			return nil, fmt.Errorf("missing required parameter: %s", name)
		}
	}
	query := url.Values{}
	for name, value := range params {
		if value == nil {
			continue
		}
		text := fmt.Sprint(value)
		if token := "{" + name + "}"; strings.Contains(path, token) {
			path = strings.ReplaceAll(path, token, url.PathEscape(text))
		} else {
			query.Set(name, text)
		}
	}
	target := c.BaseURL + path
	if len(query) > 0 {
		target += "?" + query.Encode()
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+c.APIKey)
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "flightlist-unofficial-sdk/0.1.0 (go)")
	res, err := c.HTTPClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	body, err := io.ReadAll(res.Body)
	if err != nil {
		return nil, err
	}
	if res.StatusCode >= 400 {
		failure := &Error{Status: res.StatusCode, Code: "http_error", Message: string(body)}
		var detail struct{ Error, Message string }
		if json.Unmarshal(body, &detail) == nil && detail.Error != "" {
			failure.Code, failure.Message = detail.Error, detail.Message
		}
		return nil, failure
	}
	return body, nil
}
