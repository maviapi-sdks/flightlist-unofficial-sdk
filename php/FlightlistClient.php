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
     * Look up airports/cities by name to get their IATA codes, with city, country, region,
     * coordinates and timezone.
     *
     * Parameters:
     *   $q (string, required): Airport or city name to search
     *   $limit (integer): Page size
     *   $offset (integer): Page offset
     *
     * @return array<string, mixed>
     */
    public function airports(string $q, ?int $limit = null, ?int $offset = null): array
    {
        return $this->get('/airports', ['q' => $q, 'limit' => $limit, 'offset' => $offset]);
    }

    /**
     * Look up every place the flight search accepts (airports, cities, states, countries,
     * regions, continents) by name or code, with all the matches the source holds. Use
     * `code` or `id` as fly_from/fly_to in /search-v2.
     *
     * Parameters:
     *   $q (string, required): Place name or code to look up
     *   $types (string): Only these place types (comma list of: airport, city,
     *     subdivision, country, region, continent, autonomous_territory, tourist_region,
     *     special, station, bus_station). Default: every type
     *   $locale (string): Language for place names. One of: en-US, de-DE, fr-FR, es-ES,
     *     it-IT, tr-TR, pt-PT, nl-NL, pl-PL, ru-RU
     *   $limit (integer): Page size (max 200)
     *   $offset (integer): Page offset into every match the source holds
     *
     * @return array<string, mixed>
     */
    public function airportsV2(string $q, ?string $types = null, ?string $locale = null, ?int $limit = null, ?int $offset = null): array
    {
        return $this->get('/airports-v2', ['q' => $q, 'types' => $types, 'locale' => $locale, 'limit' => $limit, 'offset' => $offset]);
    }

    /**
     * Search one-way flights between two airports/cities across a date range: price,
     * schedules, airlines, per-leg flight numbers and a booking link.
     *
     * Each successful request uses 25 credits.
     *
     * Parameters:
     *   $fly_from (string, required): Origin IATA airport or city code
     *   $fly_to (string, required): Destination IATA airport or city code
     *   $date_from (string): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy).
     *     Defaults to 7 days out
     *   $date_to (string): Latest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults to
     *     date_from + 30 days
     *   $curr (string): Currency code
     *   $adults (integer): Number of adult passengers
     *   $sort (string): Sort order. One of: price, duration, quality, date
     *   $max_stopovers (integer): Maximum stopovers per itinerary
     *   $limit (integer): Page size
     *   $offset (integer): Page offset
     *
     * @return array<string, mixed>
     */
    public function search(string $fly_from, string $fly_to, ?string $date_from = null, ?string $date_to = null, ?string $curr = null, ?int $adults = null, ?string $sort = null, ?int $max_stopovers = null, ?int $limit = null, ?int $offset = null): array
    {
        return $this->get('/search', ['fly_from' => $fly_from, 'fly_to' => $fly_to, 'date_from' => $date_from, 'date_to' => $date_to, 'curr' => $curr, 'adults' => $adults, 'sort' => $sort, 'max_stopovers' => $max_stopovers, 'limit' => $limit, 'offset' => $offset]);
    }

    /**
     * Search flights across a date range, one way or return, to a destination or anywhere,
     * with passengers and bags. Returns every itinerary the source holds for the query
     * (about 1,000 one way and 2,000 return at most; narrow with dates, stops, price,
     * cabin, airlines or one_per_city).
     *
     * Parameters:
     *   $fly_from (string, required): Origin: IATA airport or city code, ISO country
     *     code, or an `id` from /airports-v2 (comma list allowed; `city:LON` also
     *     accepted)
     *   $fly_to (string): Destination in the same forms as fly_from. Leave it out (or
     *     send `anywhere`) to search every destination
     *   $date_from (string): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy).
     *     Defaults to 7 days out; a past window rolls forward to today
     *   $date_to (string): Latest departure date. Defaults to date_from + 30 days
     *   $return_from (string): Earliest return date. Any return input makes it a return
     *     trip
     *   $return_to (string): Latest return date. Defaults to return_from
     *   $nights_from (integer): Return trip: fewest nights at the destination (0-60)
     *   $nights_to (integer): Return trip: most nights at the destination (up to 60)
     *   $adults (integer): Adult passengers (1-9)
     *   $children (integer): Child passengers (0-8)
     *   $infants (integer): Infants on lap (at most one per adult)
     *   $hold_bags (integer): Checked bags for the group (at most 2 per adult or child)
     *   $hand_bags (integer): Cabin bags for the group (at most 1 per adult or child)
     *   $cabin (string): Cabin class: M economy, W premium economy, C business, F first.
     *     One of: M, W, C, F
     *   $max_stopovers (integer): Most stops per direction (0 = direct only). One of: 0,
     *     1, 2, 3, 4
     *   $sort (string): Sort order. One of: price, quality, duration, date
     *   $curr (string): Currency code
     *   $price_to (integer): Maximum total price
     *   $max_fly_duration (integer): Maximum flight time per direction, in hours (1-60)
     *   $select_airlines (string): Only these airlines (comma-separated 2-character
     *     codes)
     *   $one_per_city (boolean): Keep only the cheapest itinerary per destination city:
     *     the broad view of an anywhere search
     *   $limit (integer): Page size (max 200). The source holds about 1,000 itineraries
     *     one way and 2,000 return per query and has no paging of its own; narrow the
     *     query to reach rows past that
     *   $offset (integer): Page offset into the itineraries the source returned
     *
     * @return array<string, mixed>
     */
    public function searchV2(string $fly_from, ?string $fly_to = null, ?string $date_from = null, ?string $date_to = null, ?string $return_from = null, ?string $return_to = null, ?int $nights_from = null, ?int $nights_to = null, ?int $adults = null, ?int $children = null, ?int $infants = null, ?int $hold_bags = null, ?int $hand_bags = null, ?string $cabin = null, ?int $max_stopovers = null, ?string $sort = null, ?string $curr = null, ?int $price_to = null, ?int $max_fly_duration = null, ?string $select_airlines = null, ?bool $one_per_city = null, ?int $limit = null, ?int $offset = null): array
    {
        return $this->get('/search-v2', ['fly_from' => $fly_from, 'fly_to' => $fly_to, 'date_from' => $date_from, 'date_to' => $date_to, 'return_from' => $return_from, 'return_to' => $return_to, 'nights_from' => $nights_from, 'nights_to' => $nights_to, 'adults' => $adults, 'children' => $children, 'infants' => $infants, 'hold_bags' => $hold_bags, 'hand_bags' => $hand_bags, 'cabin' => $cabin, 'max_stopovers' => $max_stopovers, 'sort' => $sort, 'curr' => $curr, 'price_to' => $price_to, 'max_fly_duration' => $max_fly_duration, 'select_airlines' => $select_airlines, 'one_per_city' => $one_per_city, 'limit' => $limit, 'offset' => $offset]);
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
