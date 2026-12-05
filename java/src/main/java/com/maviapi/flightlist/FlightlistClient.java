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
     * Airports whose name or city matches a search term, with their IATA and ICAO codes,
     * city and city code, country, region, continent, timezone and coordinates.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   q (string): airport or city name to search, e.g. "istanbul"
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   cursor (string): pagination.next_cursor of the previous page, sent with the same
     *     other params: the next page of the same stored copy of the list, so a walk never
     *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
     *     for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String airports(Map<String, Object> params) {
        return get("/airports", params);
    }

    /**
     * Places the flight search accepts (airports, cities, countries, regions and more)
     * matching a name or code.
     *
     * In the source's relevance order. Each has an id and code usable as fly_from/fly_to
     * in /search-flexible. matches_term is false for related places the source suggests.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   q (string): place name or code to look up, e.g. "london"
     *   types (string): only these place types, comma list of airport, city,
     *     subdivision, country, region, continent, autonomous_territory, tourist_region,
     *     special, station, bus_station (default: every type)
     *   locale (string): language for place names. One of: en-US, de-DE, fr-FR, es-ES,
     *     it-IT, tr-TR, pt-PT, nl-NL, pl-PL, ru-RU
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String places(Map<String, Object> params) {
        return get("/places", params);
    }

    /**
     * One-way flights between two airports or cities over a range of departure dates, with
     * price, times, stops and booking link.
     *
     * City codes cover all of the city's airports. The list holds the first 100
     * itineraries in the chosen sort (e.g. the 100 cheapest). Times are local with UTC
     * offset.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   fly_from (string): origin IATA airport or city code, e.g. "LON" (a code shared
     *     by a city and its airport means the city)
     *   fly_to (string): destination IATA airport or city code, e.g. "IST"
     *   date_from (string): earliest departure date, yyyy-mm-dd or dd/mm/yyyy (default:
     *     7 days from today)
     *   date_to (string): latest departure date, yyyy-mm-dd or dd/mm/yyyy (default:
     *     date_from + 30 days)
     *   curr (string): currency code for prices, e.g. "USD", "EUR"
     *   adults (integer): number of adult passengers (1-9); price is for all of them
     *   sort (string): order of the list: price (cheapest first), duration (shortest
     *     first), quality (best balance of price and time), date (earliest departure
     *     first). One of: price, duration, quality, date
     *   max_stopovers (integer): most stopovers per itinerary (0 = direct only)
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   cursor (string): pagination.next_cursor of the previous page, sent with the same
     *     other params: the next page of the same stored copy of the list, so a walk never
     *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
     *     for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String search(Map<String, Object> params) {
        return get("/search", params);
    }

    /**
     * Flight itineraries over a range of dates, one way or return, to a destination or
     * anywhere, priced for the given passengers and bags.
     *
     * Holds every itinerary found, up to 50 per departure day; narrow with dates, stops,
     * price, cabin, airlines or one_per_city. The price of one checked bag is in
     * bags_price under key "1". Times are local with UTC offset.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   fly_from (string): origin: IATA airport or city code, ISO country code, or an id
     *     from /places; comma list allowed; "city:LON" / "airport:IST" force the type (a
     *     bare 3-letter code means the airport when one has it, else the city)
     *   fly_to (string): destination in the same forms; leave out or send "anywhere" to
     *     search every destination
     *   date_from (string): earliest departure date, yyyy-mm-dd or dd/mm/yyyy (default:
     *     7 days from today; a past date rolls forward to today)
     *   date_to (string): latest departure date (default: date_from + 30 days)
     *   return_from (string): earliest return date; any return input (return_from,
     *     return_to, nights_from, nights_to) makes it a return trip
     *   return_to (string): latest return date (default: return_from)
     *   nights_from (integer): return trip: fewest nights at the destination (0-60)
     *   nights_to (integer): return trip: most nights at the destination (up to 60)
     *   adults (integer): adult passengers (1-9)
     *   children (integer): child passengers (0-8)
     *   infants (integer): infants on lap (at most one per adult)
     *   hold_bags (integer): checked bags for the whole group (at most 2 per adult or
     *     child)
     *   hand_bags (integer): cabin bags for the whole group (at most 1 per adult or
     *     child)
     *   cabin (string): cabin class: M economy (default), W premium economy, C business,
     *     F first. One of: M, W, C, F
     *   max_stopovers (integer): most stops per direction (0 = direct only). One of: 0,
     *     1, 2, 3, 4
     *   sort (string): order of the list: price (cheapest first), quality (the source's
     *     ranking), duration (shortest first), date (earliest departure first). One of:
     *     price, quality, duration, date
     *   curr (string): currency code for prices, e.g. "USD", "EUR"
     *   price_to (integer): maximum total price
     *   max_fly_duration (integer): maximum flight time per direction, in hours (1-60)
     *   select_airlines (string): only itineraries flown entirely by these airlines,
     *     comma-separated 2-character codes, e.g. "TK,PC"
     *   one_per_city (boolean): keep only the cheapest itinerary per destination city
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String searchFlexible(Map<String, Object> params) {
        return get("/search-flexible", params);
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
