// Unofficial FlightList API client for .NET.
// Not affiliated with FlightList. Endpoint reference: https://maviapi.com/apis/flightlist

using System.Globalization;
using System.Net.Http.Headers;
using System.Text.Json;

namespace FlightlistSdk;

/// <summary>An error status answered by the API.</summary>
public class ApiError : Exception
{
    public int Status { get; }
    public string Code { get; }

    public ApiError(int status, string code, string message) : base($"{status} {code}: {message}")
    {
        Status = status;
        Code = code;
    }
}

public class FlightlistClient
{
    public const string DemoKey = "mvk_test_playground_5f3c1a8d";

    private readonly string _apiKey;
    private readonly string _baseUrl;
    private readonly HttpClient _http;

    /// <summary>
    /// With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
    /// shared demo key.
    /// </summary>
    public FlightlistClient(string? apiKey = null, string? baseUrl = null, HttpClient? http = null)
    {
        _apiKey = First(apiKey, Environment.GetEnvironmentVariable("MAVIAPI_API_KEY"), DemoKey);
        var root = First(baseUrl, Environment.GetEnvironmentVariable("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        _baseUrl = root.TrimEnd('/') + "/v1/sites/flightlist";
        _http = http ?? new HttpClient { Timeout = TimeSpan.FromSeconds(120) };
    }

    // Look up airports/cities by name to get their IATA codes, with city, country, region,
    // coordinates and timezone.
    //
    // Parameters:
    //   q (string, required): Airport or city name to search
    //   limit (integer): Page size
    //   offset (integer): Page offset
    public Task<JsonElement> AirportsAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/airports", parameters, cancellationToken, "q");

    // Look up every place the flight search accepts (airports, cities, states, countries,
    // regions, continents) by name or code, with all the matches the source holds. Use
    // `code` or `id` as fly_from/fly_to in /search-v2.
    //
    // Parameters:
    //   q (string, required): Place name or code to look up
    //   types (string): Only these place types (comma list of: airport, city,
    //     subdivision, country, region, continent, autonomous_territory, tourist_region,
    //     special, station, bus_station). Default: every type
    //   locale (string): Language for place names. One of: en-US, de-DE, fr-FR, es-ES,
    //     it-IT, tr-TR, pt-PT, nl-NL, pl-PL, ru-RU
    //   limit (integer): Page size (max 200)
    //   offset (integer): Page offset into every match the source holds
    public Task<JsonElement> AirportsV2Async(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/airports-v2", parameters, cancellationToken, "q");

    // Search one-way flights between two airports/cities across a date range: price,
    // schedules, airlines, per-leg flight numbers and a booking link.
    //
    // Each successful request uses 25 credits.
    //
    // Parameters:
    //   fly_from (string, required): Origin IATA airport or city code
    //   fly_to (string, required): Destination IATA airport or city code
    //   date_from (string): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults
    //     to 7 days out
    //   date_to (string): Latest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults to
    //     date_from + 30 days
    //   curr (string): Currency code
    //   adults (integer): Number of adult passengers
    //   sort (string): Sort order. One of: price, duration, quality, date
    //   max_stopovers (integer): Maximum stopovers per itinerary
    //   limit (integer): Page size
    //   offset (integer): Page offset
    public Task<JsonElement> SearchAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/search", parameters, cancellationToken, "fly_from", "fly_to");

    // Search flights across a date range, one way or return, to a destination or anywhere,
    // with passengers and bags. Returns every itinerary the source holds for the query
    // (about 1,000 one way and 2,000 return at most; narrow with dates, stops, price,
    // cabin, airlines or one_per_city).
    //
    // Parameters:
    //   fly_from (string, required): Origin: IATA airport or city code, ISO country
    //     code, or an `id` from /airports-v2 (comma list allowed; `city:LON` also
    //     accepted)
    //   fly_to (string): Destination in the same forms as fly_from. Leave it out (or
    //     send `anywhere`) to search every destination
    //   date_from (string): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults
    //     to 7 days out; a past window rolls forward to today
    //   date_to (string): Latest departure date. Defaults to date_from + 30 days
    //   return_from (string): Earliest return date. Any return input makes it a return
    //     trip
    //   return_to (string): Latest return date. Defaults to return_from
    //   nights_from (integer): Return trip: fewest nights at the destination (0-60)
    //   nights_to (integer): Return trip: most nights at the destination (up to 60)
    //   adults (integer): Adult passengers (1-9)
    //   children (integer): Child passengers (0-8)
    //   infants (integer): Infants on lap (at most one per adult)
    //   hold_bags (integer): Checked bags for the group (at most 2 per adult or child)
    //   hand_bags (integer): Cabin bags for the group (at most 1 per adult or child)
    //   cabin (string): Cabin class: M economy, W premium economy, C business, F first.
    //     One of: M, W, C, F
    //   max_stopovers (integer): Most stops per direction (0 = direct only). One of: 0,
    //     1, 2, 3, 4
    //   sort (string): Sort order. One of: price, quality, duration, date
    //   curr (string): Currency code
    //   price_to (integer): Maximum total price
    //   max_fly_duration (integer): Maximum flight time per direction, in hours (1-60)
    //   select_airlines (string): Only these airlines (comma-separated 2-character
    //     codes)
    //   one_per_city (boolean): Keep only the cheapest itinerary per destination city:
    //     the broad view of an anywhere search
    //   limit (integer): Page size (max 200). The source holds about 1,000 itineraries
    //     one way and 2,000 return per query and has no paging of its own; narrow the
    //     query to reach rows past that
    //   offset (integer): Page offset into the itineraries the source returned
    public Task<JsonElement> SearchV2Async(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/search-v2", parameters, cancellationToken, "fly_from");

    private static string First(params string?[] values) => values.First(value => !string.IsNullOrEmpty(value))!;

    private async Task<JsonElement> GetAsync(string path, IDictionary<string, object?> parameters, CancellationToken cancellationToken, params string[] required)
    {
        foreach (var name in required)
        {
            if (!parameters.TryGetValue(name, out var given) || given is null)
            {
                throw new ArgumentException($"Missing required parameter: {name}");
            }
        }
        var query = new List<string>();
        foreach (var (name, value) in parameters)
        {
            if (value is null)
            {
                continue;
            }
            var text = value switch
            {
                bool flag => flag ? "true" : "false",
                IFormattable number => number.ToString(null, CultureInfo.InvariantCulture),
                _ => value.ToString() ?? "",
            };
            var token = "{" + name + "}";
            if (path.Contains(token))
            {
                path = path.Replace(token, Uri.EscapeDataString(text));
            }
            else
            {
                query.Add(Uri.EscapeDataString(name) + "=" + Uri.EscapeDataString(text));
            }
        }
        var url = _baseUrl + path + (query.Count > 0 ? "?" + string.Join("&", query) : "");
        using var request = new HttpRequestMessage(HttpMethod.Get, url);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _apiKey);
        request.Headers.Accept.ParseAdd("application/json");
        request.Headers.UserAgent.ParseAdd("flightlist-unofficial-sdk/0.1.0 (csharp)");
        using var response = await _http.SendAsync(request, cancellationToken);
        var body = await response.Content.ReadAsStringAsync(cancellationToken);
        JsonElement? data = null;
        try
        {
            using var document = JsonDocument.Parse(body);
            data = document.RootElement.Clone();
        }
        catch (JsonException)
        {
        }
        if (response.IsSuccessStatusCode && data is JsonElement result)
        {
            return result;
        }
        string Field(string name, string fallback) =>
            data is { ValueKind: JsonValueKind.Object } detail && detail.TryGetProperty(name, out var field) && field.ValueKind == JsonValueKind.String
                ? field.GetString()!
                : fallback;
        throw new ApiError((int)response.StatusCode, Field("error", "http_error"), Field("message", body.Length > 200 ? body[..200] : body));
    }
}
