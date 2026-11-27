export declare const DEMO_KEY: string;

export interface ClientOptions {
  /** Your maviapi API key. Default: the MAVIAPI_API_KEY environment variable, then the shared demo key. */
  apiKey?: string;
  baseUrl?: string;
  /** Milliseconds. Default 120000. */
  timeout?: number;
  fetch?: typeof fetch;
}

/** An error status answered by the API. */
export declare class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string);
}

export interface AirportsParams {
  /**
   * Airport or city name to search
   */
  "q": string;
  /**
   * Page size
   */
  "limit"?: number;
  /**
   * Page offset
   */
  "offset"?: number;
}

export interface AirportsV2Params {
  /**
   * Place name or code to look up
   */
  "q": string;
  /**
   * Only these place types (comma list of: airport, city, subdivision, country, region,
   * continent, autonomous_territory, tourist_region, special, station, bus_station).
   * Default: every type
   */
  "types"?: string;
  /**
   * Language for place names. One of: en-US, de-DE, fr-FR, es-ES, it-IT, tr-TR, pt-PT,
   * nl-NL, pl-PL, ru-RU
   */
  "locale"?: string;
  /**
   * Page size (max 200)
   */
  "limit"?: number;
  /**
   * Page offset into every match the source holds
   */
  "offset"?: number;
}

export interface SearchParams {
  /**
   * Origin IATA airport or city code
   */
  "fly_from": string;
  /**
   * Destination IATA airport or city code
   */
  "fly_to": string;
  /**
   * Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults to 7 days out
   */
  "date_from"?: string;
  /**
   * Latest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults to date_from + 30 days
   */
  "date_to"?: string;
  /**
   * Currency code
   */
  "curr"?: string;
  /**
   * Number of adult passengers
   */
  "adults"?: number;
  /**
   * Sort order. One of: price, duration, quality, date
   */
  "sort"?: string;
  /**
   * Maximum stopovers per itinerary
   */
  "max_stopovers"?: number;
  /**
   * Page size
   */
  "limit"?: number;
  /**
   * Page offset
   */
  "offset"?: number;
}

export interface SearchV2Params {
  /**
   * Origin: IATA airport or city code, ISO country code, or an `id` from /airports-v2
   * (comma list allowed; `city:LON` also accepted)
   */
  "fly_from": string;
  /**
   * Destination in the same forms as fly_from. Leave it out (or send `anywhere`) to
   * search every destination
   */
  "fly_to"?: string;
  /**
   * Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults to 7 days out; a past
   * window rolls forward to today
   */
  "date_from"?: string;
  /**
   * Latest departure date. Defaults to date_from + 30 days
   */
  "date_to"?: string;
  /**
   * Earliest return date. Any return input makes it a return trip
   */
  "return_from"?: string;
  /**
   * Latest return date. Defaults to return_from
   */
  "return_to"?: string;
  /**
   * Return trip: fewest nights at the destination (0-60)
   */
  "nights_from"?: number;
  /**
   * Return trip: most nights at the destination (up to 60)
   */
  "nights_to"?: number;
  /**
   * Adult passengers (1-9)
   */
  "adults"?: number;
  /**
   * Child passengers (0-8)
   */
  "children"?: number;
  /**
   * Infants on lap (at most one per adult)
   */
  "infants"?: number;
  /**
   * Checked bags for the group (at most 2 per adult or child)
   */
  "hold_bags"?: number;
  /**
   * Cabin bags for the group (at most 1 per adult or child)
   */
  "hand_bags"?: number;
  /**
   * Cabin class: M economy, W premium economy, C business, F first. One of: M, W, C, F
   */
  "cabin"?: string;
  /**
   * Most stops per direction (0 = direct only). One of: 0, 1, 2, 3, 4
   */
  "max_stopovers"?: number;
  /**
   * Sort order. One of: price, quality, duration, date
   */
  "sort"?: string;
  /**
   * Currency code
   */
  "curr"?: string;
  /**
   * Maximum total price
   */
  "price_to"?: number;
  /**
   * Maximum flight time per direction, in hours (1-60)
   */
  "max_fly_duration"?: number;
  /**
   * Only these airlines (comma-separated 2-character codes)
   */
  "select_airlines"?: string;
  /**
   * Keep only the cheapest itinerary per destination city: the broad view of an anywhere
   * search
   */
  "one_per_city"?: boolean;
  /**
   * Page size (max 200). The source holds about 1,000 itineraries one way and 2,000
   * return per query and has no paging of its own; narrow the query to reach rows past
   * that
   */
  "limit"?: number;
  /**
   * Page offset into the itineraries the source returned
   */
  "offset"?: number;
}

export declare class FlightlistClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
  /**
   * Look up airports/cities by name to get their IATA codes, with city, country, region,
   * coordinates and timezone.
   *
   * Parameters:
   *   q (string, required): Airport or city name to search
   *   limit (integer): Page size
   *   offset (integer): Page offset
   */
  airports(params: AirportsParams): Promise<Record<string, any>>;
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
  airportsV2(params: AirportsV2Params): Promise<Record<string, any>>;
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
  search(params: SearchParams): Promise<Record<string, any>>;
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
  searchV2(params: SearchV2Params): Promise<Record<string, any>>;
}
