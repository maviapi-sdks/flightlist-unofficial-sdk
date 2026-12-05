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
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  airports(params = {}) {
    return this.request("/airports", params, []);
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
   */
  places(params = {}) {
    return this.request("/places", params, []);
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
   */
  search(params = {}) {
    return this.request("/search", params, []);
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
