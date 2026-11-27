// Unofficial FlightList API client for Java 11+.
// Not affiliated with FlightList. Endpoint reference: https://maviapi.com/apis/flightlist

package com.maviapi.flightlist;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

/** FlightList API client. Every method returns the response body: a JSON document. */
public class FlightlistClient {
    public static final String DEMO_KEY = "mvk_test_playground_5f3c1a8d";

    /** An error status answered by the API. Its body is a JSON object with "error" and "message". */
    public static class ApiError extends RuntimeException {
        private final int status;
        private final String body;

        public ApiError(int status, String body) {
            super(status + ": " + body);
            this.status = status;
            this.body = body;
        }

        public int getStatus() {
            return status;
        }

        public String getBody() {
            return body;
        }
    }

    private final String apiKey;
    private final String baseUrl;
    private final HttpClient http = HttpClient.newHttpClient();

    /** Uses the MAVIAPI_API_KEY environment variable, then the shared demo key. */
    public FlightlistClient() {
        this(null, null);
    }

    public FlightlistClient(String apiKey) {
        this(apiKey, null);
    }

    public FlightlistClient(String apiKey, String baseUrl) {
        this.apiKey = first(apiKey, System.getenv("MAVIAPI_API_KEY"), DEMO_KEY);
        String root = first(baseUrl, System.getenv("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        while (root.endsWith("/")) {
            root = root.substring(0, root.length() - 1);
        }
        this.baseUrl = root + "/v1/sites/flightlist";
    }

    /**
     * Look up airports/cities by name to get their IATA codes, with city, country, region,
     * coordinates and timezone.
     *
     * Parameters:
     *   q (string, required): Airport or city name to search
     *   limit (integer): Page size
     *   offset (integer): Page offset
     */
    public String airports(Map<String, Object> params) {
        return get("/airports", params, "q");
    }

    /**
     * Look up every place the flight search accepts (airports, cities, states, countries,
     * regions, continents) by name or code, with all the matches the source holds. Use
     * `code` or `id` as fly_from/fly_to in /search-v2.
     *
     * Parameters:
     *   q (string, required): Place name or code to look up
     *   types (string): Only these place types (comma list of: airport, city,
     *     subdivision, country, region, continent, autonomous_territory, tourist_region,
     *     special, station, bus_station). Default: every type
     *   locale (string): Language for place names. One of: en-US, de-DE, fr-FR, es-ES,
     *     it-IT, tr-TR, pt-PT, nl-NL, pl-PL, ru-RU
     *   limit (integer): Page size (max 200)
     *   offset (integer): Page offset into every match the source holds
     */
    public String airportsV2(Map<String, Object> params) {
        return get("/airports-v2", params, "q");
    }

    /**
     * Search one-way flights between two airports/cities across a date range: price,
     * schedules, airlines, per-leg flight numbers and a booking link.
     *
     * Each successful request uses 25 credits.
     *
     * Parameters:
     *   fly_from (string, required): Origin IATA airport or city code
     *   fly_to (string, required): Destination IATA airport or city code
     *   date_from (string): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults
     *     to 7 days out
     *   date_to (string): Latest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults to
     *     date_from + 30 days
     *   curr (string): Currency code
     *   adults (integer): Number of adult passengers
     *   sort (string): Sort order. One of: price, duration, quality, date
     *   max_stopovers (integer): Maximum stopovers per itinerary
     *   limit (integer): Page size
     *   offset (integer): Page offset
     */
    public String search(Map<String, Object> params) {
        return get("/search", params, "fly_from", "fly_to");
    }

    /**
     * Search flights across a date range, one way or return, to a destination or anywhere,
     * with passengers and bags. Returns every itinerary the source holds for the query
     * (about 1,000 one way and 2,000 return at most; narrow with dates, stops, price,
     * cabin, airlines or one_per_city).
     *
     * Parameters:
     *   fly_from (string, required): Origin: IATA airport or city code, ISO country
     *     code, or an `id` from /airports-v2 (comma list allowed; `city:LON` also
     *     accepted)
     *   fly_to (string): Destination in the same forms as fly_from. Leave it out (or
     *     send `anywhere`) to search every destination
     *   date_from (string): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults
     *     to 7 days out; a past window rolls forward to today
     *   date_to (string): Latest departure date. Defaults to date_from + 30 days
     *   return_from (string): Earliest return date. Any return input makes it a return
     *     trip
     *   return_to (string): Latest return date. Defaults to return_from
     *   nights_from (integer): Return trip: fewest nights at the destination (0-60)
     *   nights_to (integer): Return trip: most nights at the destination (up to 60)
     *   adults (integer): Adult passengers (1-9)
     *   children (integer): Child passengers (0-8)
     *   infants (integer): Infants on lap (at most one per adult)
     *   hold_bags (integer): Checked bags for the group (at most 2 per adult or child)
     *   hand_bags (integer): Cabin bags for the group (at most 1 per adult or child)
     *   cabin (string): Cabin class: M economy, W premium economy, C business, F first.
     *     One of: M, W, C, F
     *   max_stopovers (integer): Most stops per direction (0 = direct only). One of: 0,
     *     1, 2, 3, 4
     *   sort (string): Sort order. One of: price, quality, duration, date
     *   curr (string): Currency code
     *   price_to (integer): Maximum total price
     *   max_fly_duration (integer): Maximum flight time per direction, in hours (1-60)
     *   select_airlines (string): Only these airlines (comma-separated 2-character
     *     codes)
     *   one_per_city (boolean): Keep only the cheapest itinerary per destination city:
     *     the broad view of an anywhere search
     *   limit (integer): Page size (max 200). The source holds about 1,000 itineraries
     *     one way and 2,000 return per query and has no paging of its own; narrow the
     *     query to reach rows past that
     *   offset (integer): Page offset into the itineraries the source returned
     */
    public String searchV2(Map<String, Object> params) {
        return get("/search-v2", params, "fly_from");
    }

    private static String first(String... values) {
        for (String value : values) {
            if (value != null && !value.isEmpty()) {
                return value;
            }
        }
        return "";
    }

    private String get(String path, Map<String, Object> params, String... required) {
        for (String name : required) {
            if (params.get(name) == null) {
                throw new IllegalArgumentException("Missing required parameter: " + name);
            }
        }
        StringBuilder query = new StringBuilder();
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            if (entry.getValue() == null) {
                continue;
            }
            String token = "{" + entry.getKey() + "}";
            String text = URLEncoder.encode(String.valueOf(entry.getValue()), StandardCharsets.UTF_8);
            if (path.contains(token)) {
                path = path.replace(token, text.replace("+", "%20"));
            } else {
                query.append(query.length() == 0 ? "?" : "&")
                    .append(URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8))
                    .append("=")
                    .append(text);
            }
        }
        HttpRequest request = HttpRequest.newBuilder(URI.create(baseUrl + path + query))
            .timeout(Duration.ofSeconds(120))
            .header("Authorization", "Bearer " + apiKey)
            .header("Accept", "application/json")
            .header("User-Agent", "flightlist-unofficial-sdk/0.1.0 (java)")
            .GET()
            .build();
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                throw new ApiError(response.statusCode(), response.body());
            }
            return response.body();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
