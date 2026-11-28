<?php

// Unofficial FlightList API client for PHP.
// Not affiliated with FlightList. Endpoint reference: https://maviapi.com/apis/flightlist

declare(strict_types=1);

namespace FlightlistSdk;

/** An error status answered by the API. */
class ApiError extends \RuntimeException
{
    public function __construct(
        public readonly int $status,
        public readonly string $errorCode,
        string $message,
    ) {
        parent::__construct("$status $errorCode: $message", $status);
    }
}

class FlightlistClient
{
    public const DEMO_KEY = 'mvk_test_playground_5f3c1a8d';

    private string $apiKey;
    private string $baseUrl;

    /**
     * With no $apiKey it uses the MAVIAPI_API_KEY environment variable, then the
     * shared demo key.
     */
    public function __construct(?string $apiKey = null, ?string $baseUrl = null, private int $timeout = 120)
    {
        $this->apiKey = $apiKey ?: (getenv('MAVIAPI_API_KEY') ?: self::DEMO_KEY);
        $root = $baseUrl ?: (getenv('MAVIAPI_BASE_URL') ?: 'https://api.maviapi.com');
        $this->baseUrl = rtrim($root, '/') . '/v1/sites/flightlist';
    }

    /**
     * Airports whose name or city matches a search term, with their IATA and ICAO codes,
     * city and city code, country, region, continent, timezone and coordinates.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   $q (string): airport or city name to search, e.g. "istanbul"
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function airports(?string $q = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/airports', ['q' => $q, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * Every place the flight search accepts (airports, cities, states, countries, regions,
     * continents, tourist regions, stations...) matching a name or code, in the source's
     * relevance order. Each has an `id` and `code` usable as fly_from/fly_to in
     * /search-v2, plus city, country, region, continent, timezone, coordinates, popularity
     * rank and whether its name actually contains the term (`matches_term`; false for
     * related places the source suggests).
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   $q (string): place name or code to look up, e.g. "london"
     *   $types (string): only these place types, comma list of airport, city,
     *     subdivision, country, region, continent, autonomous_territory, tourist_region,
     *     special, station, bus_station (default: every type)
     *   $locale (string): language for place names. One of: en-US, de-DE, fr-FR, es-ES,
     *     it-IT, tr-TR, pt-PT, nl-NL, pl-PL, ru-RU
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function airportsV2(?string $q = null, ?string $types = null, ?string $locale = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/airports-v2', ['q' => $q, 'types' => $types, 'locale' => $locale, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * One-way flights between two airports or cities over a range of departure dates:
     * total price, departure and arrival (local time with UTC offset), duration, stops,
     * airlines, seats left, a booking link and every leg with its flight number. City
     * codes cover all of the city's airports. The list holds the first 100 itineraries for
     * the route and dates in the chosen sort (e.g. the 100 cheapest).
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   $fly_from (string): origin IATA airport or city code, e.g. "LON" (a code shared
     *     by a city and its airport means the city)
     *   $fly_to (string): destination IATA airport or city code, e.g. "IST"
     *   $date_from (string): earliest departure date, yyyy-mm-dd or dd/mm/yyyy (default:
     *     7 days from today)
     *   $date_to (string): latest departure date, yyyy-mm-dd or dd/mm/yyyy (default:
     *     date_from + 30 days)
     *   $curr (string): currency code for prices, e.g. "USD", "EUR"
     *   $adults (integer): number of adult passengers (1-9); price is for all of them
     *   $sort (string): order of the list: price (cheapest first), duration (shortest
     *     first), quality (best balance of price and time), date (earliest departure
     *     first). One of: price, duration, quality, date
     *   $max_stopovers (integer): most stopovers per itinerary (0 = direct only)
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function search(?string $fly_from = null, ?string $fly_to = null, ?string $date_from = null, ?string $date_to = null, ?string $curr = null, ?int $adults = null, ?string $sort = null, ?int $max_stopovers = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/search', ['fly_from' => $fly_from, 'fly_to' => $fly_to, 'date_from' => $date_from, 'date_to' => $date_to, 'curr' => $curr, 'adults' => $adults, 'sort' => $sort, 'max_stopovers' => $max_stopovers, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * Flight itineraries over a range of dates, one way or return, to a destination or
     * anywhere, priced for the given passengers and bags. Each itinerary has its total
     * price (with a per-passenger split), origin and destination airport/city/country,
     * departure and arrival times (local time with UTC offset), return times, nights at
     * the destination, durations, stops, airlines, seats left, the price of one checked
     * bag (`bags_price` key "1"), a booking link and every leg (direction, flight number,
     * carrier, airports, times). The list holds every itinerary found, up to 50 per
     * departure day; narrow with dates, stops, price, cabin, airlines or one_per_city.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   $fly_from (string): origin: IATA airport or city code, ISO country code, or an
     *     id from /airports-v2; comma list allowed; "city:LON" / "airport:IST" force the
     *     type (a bare 3-letter code means the airport when one has it, else the city)
     *   $fly_to (string): destination in the same forms; leave out or send "anywhere" to
     *     search every destination
     *   $date_from (string): earliest departure date, yyyy-mm-dd or dd/mm/yyyy (default:
     *     7 days from today; a past date rolls forward to today)
     *   $date_to (string): latest departure date (default: date_from + 30 days)
     *   $return_from (string): earliest return date; any return input (return_from,
     *     return_to, nights_from, nights_to) makes it a return trip
     *   $return_to (string): latest return date (default: return_from)
     *   $nights_from (integer): return trip: fewest nights at the destination (0-60)
     *   $nights_to (integer): return trip: most nights at the destination (up to 60)
     *   $adults (integer): adult passengers (1-9)
     *   $children (integer): child passengers (0-8)
     *   $infants (integer): infants on lap (at most one per adult)
     *   $hold_bags (integer): checked bags for the whole group (at most 2 per adult or
     *     child)
     *   $hand_bags (integer): cabin bags for the whole group (at most 1 per adult or
     *     child)
     *   $cabin (string): cabin class: M economy (default), W premium economy, C
     *     business, F first. One of: M, W, C, F
     *   $max_stopovers (integer): most stops per direction (0 = direct only). One of: 0,
     *     1, 2, 3, 4
     *   $sort (string): order of the list: price (cheapest first), quality (the source's
     *     ranking), duration (shortest first), date (earliest departure first). One of:
     *     price, quality, duration, date
     *   $curr (string): currency code for prices, e.g. "USD", "EUR"
     *   $price_to (integer): maximum total price
     *   $max_fly_duration (integer): maximum flight time per direction, in hours (1-60)
     *   $select_airlines (string): only itineraries flown entirely by these airlines,
     *     comma-separated 2-character codes, e.g. "TK,PC"
     *   $one_per_city (boolean): keep only the cheapest itinerary per destination city
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function searchV2(?string $fly_from = null, ?string $fly_to = null, ?string $date_from = null, ?string $date_to = null, ?string $return_from = null, ?string $return_to = null, ?int $nights_from = null, ?int $nights_to = null, ?int $adults = null, ?int $children = null, ?int $infants = null, ?int $hold_bags = null, ?int $hand_bags = null, ?string $cabin = null, ?int $max_stopovers = null, ?string $sort = null, ?string $curr = null, ?int $price_to = null, ?int $max_fly_duration = null, ?string $select_airlines = null, ?bool $one_per_city = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/search-v2', ['fly_from' => $fly_from, 'fly_to' => $fly_to, 'date_from' => $date_from, 'date_to' => $date_to, 'return_from' => $return_from, 'return_to' => $return_to, 'nights_from' => $nights_from, 'nights_to' => $nights_to, 'adults' => $adults, 'children' => $children, 'infants' => $infants, 'hold_bags' => $hold_bags, 'hand_bags' => $hand_bags, 'cabin' => $cabin, 'max_stopovers' => $max_stopovers, 'sort' => $sort, 'curr' => $curr, 'price_to' => $price_to, 'max_fly_duration' => $max_fly_duration, 'select_airlines' => $select_airlines, 'one_per_city' => $one_per_city, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * @param array<string, scalar|null> $params
     * @return array<string, mixed>
     */
    private function get(string $path, array $params): array
    {
        $query = [];
        foreach ($params as $name => $value) {
            if ($value === null) {
                continue;
            }
            $text = is_bool($value) ? ($value ? 'true' : 'false') : (string) $value;
            $token = '{' . $name . '}';
            if (str_contains($path, $token)) {
                $path = str_replace($token, rawurlencode($text), $path);
            } else {
                $query[$name] = $text;
            }
        }
        $curl = curl_init($this->baseUrl . $path . ($query ? '?' . http_build_query($query) : ''));
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeout,
            CURLOPT_USERAGENT => 'flightlist-unofficial-sdk/0.1.0 (php)',
            CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $this->apiKey, 'Accept: application/json'],
        ]);
        $body = curl_exec($curl);
        if ($body === false) {
            throw new ApiError(0, 'network_error', curl_error($curl));
        }
        $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        $data = json_decode($body, true);
        if ($status >= 400) {
            $detail = is_array($data) ? $data : [];
            throw new ApiError(
                $status,
                (string) ($detail['error'] ?? 'http_error'),
                (string) ($detail['message'] ?? substr($body, 0, 200)),
            );
        }
        return is_array($data) ? $data : [];
    }
}
