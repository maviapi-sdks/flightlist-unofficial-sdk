// Unofficial FlightList API client for JavaScript and TypeScript.
// Not affiliated with FlightList. Endpoint reference: https://maviapi.com/apis/flightlist

export const DEMO_KEY = "mvk_test_playground_5f3c1a8d";

/** An error status answered by the API. */
export class ApiError extends Error {
  constructor(status, code, message) {
    super(`${status} ${code}: ${message}`);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export class FlightlistClient {
  /**
   * With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
   * shared demo key.
   */
  constructor({ apiKey, baseUrl, timeout = 120_000, fetch: fetcher } = {}) {
    const env = globalThis.process?.env ?? {};
    this.apiKey = apiKey || env.MAVIAPI_API_KEY || DEMO_KEY;
    let root = baseUrl || env.MAVIAPI_BASE_URL || "https://api.maviapi.com";
    while (root.endsWith("/")) root = root.slice(0, -1);
    this.baseUrl = root + "/v1/sites/flightlist";
    this.timeout = timeout;
    this.fetch = fetcher ?? ((...args) => globalThis.fetch(...args));
  }

  /**
   * Airports whose name or city matches a search term, with their IATA and ICAO codes,
   * city and city code, country, region, continent, timezone and coordinates.
   *
   * Each successful request uses 5 credits.
   */
  airports(params = {}) {
    return this.request("/airports", params, []);
  }

  /**
   * Every place the flight search accepts (airports, cities, states, countries, regions,
   * continents, tourist regions, stations...) matching a name or code, in the source's
   * relevance order. Each has an `id` and `code` usable as fly_from/fly_to in
   * /search-flexible, plus city, country, region, continent, timezone, coordinates,
   * popularity rank and whether its name actually contains the term (`matches_term`;
   * false for related places the source suggests).
   *
   * Each successful request uses 5 credits.
   */
  places(params = {}) {
    return this.request("/places", params, []);
  }

  /**
   * One-way flights between two airports or cities over a range of departure dates:
   * total price, departure and arrival (local time with UTC offset), duration, stops,
   * airlines, seats left, a booking link and every leg with its flight number. City
   * codes cover all of the city's airports. The list holds the first 100 itineraries for
   * the route and dates in the chosen sort (e.g. the 100 cheapest).
   *
   * Each successful request uses 5 credits.
   */
  search(params = {}) {
    return this.request("/search", params, []);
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
   */
  searchFlexible(params = {}) {
    return this.request("/search-flexible", params, []);
  }

  /** GET one endpoint path. Parameters named in the path go there, the rest in the query. */
  async request(path, params = {}, required = []) {
    for (const name of required) {
      if (params[name] == null) throw new TypeError(`Missing required parameter: ${name}`);
    }
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) {
      if (value == null) continue;
      const token = `{${name}}`;
      if (path.includes(token)) path = path.replace(token, encodeURIComponent(String(value)));
      else query.set(name, String(value));
    }
    const search = query.toString();
    const response = await this.fetch(this.baseUrl + path + (search ? `?${search}` : ""), {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        Accept: "application/json",
        "User-Agent": "flightlist-unofficial-sdk/0.1.0 (javascript)",
      },
      signal: AbortSignal.timeout(this.timeout),
    });
    const text = await response.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch {}
    if (!response.ok) {
      throw new ApiError(response.status, body?.error ?? "http_error", body?.message ?? text.slice(0, 200));
    }
    return body;
  }
}
