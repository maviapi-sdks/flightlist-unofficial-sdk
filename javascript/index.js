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
   * Look up airports/cities by name to get their IATA codes, with city, country, region,
   * coordinates and timezone.
   */
  airports(params) {
    return this.request("/airports", params, ["q"]);
  }

  /**
   * Look up every place the flight search accepts (airports, cities, states, countries,
   * regions, continents) by name or code, with all the matches the source holds. Use
   * `code` or `id` as fly_from/fly_to in /search-v2.
   */
  airportsV2(params) {
    return this.request("/airports-v2", params, ["q"]);
  }

  /**
   * Search one-way flights between two airports/cities across a date range: price,
   * schedules, airlines, per-leg flight numbers and a booking link.
   *
   * Each successful request uses 25 credits.
   */
  search(params) {
    return this.request("/search", params, ["fly_from", "fly_to"]);
  }

  /**
   * Search flights across a date range, one way or return, to a destination or anywhere,
   * with passengers and bags. Returns every itinerary the source holds for the query
   * (about 1,000 one way and 2,000 return at most; narrow with dates, stops, price,
   * cabin, airlines or one_per_city).
   */
  searchV2(params) {
    return this.request("/search-v2", params, ["fly_from"]);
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
