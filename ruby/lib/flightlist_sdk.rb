# frozen_string_literal: true

# Unofficial FlightList API client for Ruby.
# Not affiliated with FlightList. Endpoint reference: https://maviapi.com/apis/flightlist

require "json"
require "net/http"
require "uri"

module FlightlistSdk
  VERSION = "0.1.0"
  DEMO_KEY = "mvk_test_playground_5f3c1a8d"

  # An error status answered by the API.
  class ApiError < StandardError
    attr_reader :status, :code

    def initialize(status, code, message)
      super("#{status} #{code}: #{message}")
      @status = status
      @code = code
    end
  end

  class Client
    # With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    # shared demo key.
    def initialize(api_key: nil, base_url: nil, timeout: 120)
      given = ->(*values) { values.find { |value| value && !value.empty? } }
      @api_key = given.call(api_key, ENV["MAVIAPI_API_KEY"], DEMO_KEY)
      root = given.call(base_url, ENV["MAVIAPI_BASE_URL"], "https://api.maviapi.com")
      @base_url = root.sub(%r{/+\z}, "") + "/v1/sites/flightlist"
      @timeout = timeout
    end

    # Look up airports/cities by name to get their IATA codes, with city, country, region,
    # coordinates and timezone.
    #
    # Parameters:
    #   q (string, required): Airport or city name to search
    #   limit (integer): Page size
    #   offset (integer): Page offset
    def airports(**params)
      get("/airports", params, %w[q])
    end

    # Look up every place the flight search accepts (airports, cities, states, countries,
    # regions, continents) by name or code, with all the matches the source holds. Use
    # `code` or `id` as fly_from/fly_to in /search-v2.
    #
    # Parameters:
    #   q (string, required): Place name or code to look up
    #   types (string): Only these place types (comma list of: airport, city,
    #     subdivision, country, region, continent, autonomous_territory, tourist_region,
    #     special, station, bus_station). Default: every type
    #   locale (string): Language for place names. One of: en-US, de-DE, fr-FR, es-ES,
    #     it-IT, tr-TR, pt-PT, nl-NL, pl-PL, ru-RU
    #   limit (integer): Page size (max 200)
    #   offset (integer): Page offset into every match the source holds
    def airports_v2(**params)
      get("/airports-v2", params, %w[q])
    end

    # Search one-way flights between two airports/cities across a date range: price,
    # schedules, airlines, per-leg flight numbers and a booking link.
    #
    # Each successful request uses 25 credits.
    #
    # Parameters:
    #   fly_from (string, required): Origin IATA airport or city code
    #   fly_to (string, required): Destination IATA airport or city code
    #   date_from (string): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults
    #     to 7 days out
    #   date_to (string): Latest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults to
    #     date_from + 30 days
    #   curr (string): Currency code
    #   adults (integer): Number of adult passengers
    #   sort (string): Sort order. One of: price, duration, quality, date
    #   max_stopovers (integer): Maximum stopovers per itinerary
    #   limit (integer): Page size
    #   offset (integer): Page offset
    def search(**params)
      get("/search", params, %w[fly_from fly_to])
    end

    # Search flights across a date range, one way or return, to a destination or anywhere,
    # with passengers and bags. Returns every itinerary the source holds for the query
    # (about 1,000 one way and 2,000 return at most; narrow with dates, stops, price,
    # cabin, airlines or one_per_city).
    #
    # Parameters:
    #   fly_from (string, required): Origin: IATA airport or city code, ISO country
    #     code, or an `id` from /airports-v2 (comma list allowed; `city:LON` also
    #     accepted)
    #   fly_to (string): Destination in the same forms as fly_from. Leave it out (or
    #     send `anywhere`) to search every destination
    #   date_from (string): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults
    #     to 7 days out; a past window rolls forward to today
    #   date_to (string): Latest departure date. Defaults to date_from + 30 days
    #   return_from (string): Earliest return date. Any return input makes it a return
    #     trip
    #   return_to (string): Latest return date. Defaults to return_from
    #   nights_from (integer): Return trip: fewest nights at the destination (0-60)
    #   nights_to (integer): Return trip: most nights at the destination (up to 60)
    #   adults (integer): Adult passengers (1-9)
    #   children (integer): Child passengers (0-8)
    #   infants (integer): Infants on lap (at most one per adult)
    #   hold_bags (integer): Checked bags for the group (at most 2 per adult or child)
    #   hand_bags (integer): Cabin bags for the group (at most 1 per adult or child)
    #   cabin (string): Cabin class: M economy, W premium economy, C business, F first.
    #     One of: M, W, C, F
    #   max_stopovers (integer): Most stops per direction (0 = direct only). One of: 0,
    #     1, 2, 3, 4
    #   sort (string): Sort order. One of: price, quality, duration, date
    #   curr (string): Currency code
    #   price_to (integer): Maximum total price
    #   max_fly_duration (integer): Maximum flight time per direction, in hours (1-60)
    #   select_airlines (string): Only these airlines (comma-separated 2-character
    #     codes)
    #   one_per_city (boolean): Keep only the cheapest itinerary per destination city:
    #     the broad view of an anywhere search
    #   limit (integer): Page size (max 200). The source holds about 1,000 itineraries
    #     one way and 2,000 return per query and has no paging of its own; narrow the
    #     query to reach rows past that
    #   offset (integer): Page offset into the itineraries the source returned
    def search_v2(**params)
      get("/search-v2", params, %w[fly_from])
    end

    private

    def get(path, params, required)
      params = params.transform_keys(&:to_s)
      missing = required.find { |name| params[name].nil? }
      raise ArgumentError, "missing required parameter: #{missing}" if missing

      query = {}
      params.each do |name, value|
        next if value.nil?

        token = "{#{name}}"
        if path.include?(token)
          path = path.sub(token, URI.encode_www_form_component(value.to_s).gsub("+", "%20"))
        else
          query[name] = value.to_s
        end
      end
      uri = URI(@base_url + path)
      uri.query = URI.encode_www_form(query) unless query.empty?
      request = Net::HTTP::Get.new(uri)
      request["Authorization"] = "Bearer #{@api_key}"
      request["Accept"] = "application/json"
      request["User-Agent"] = "flightlist-unofficial-sdk/0.1.0 (ruby)"
      response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: uri.scheme == "https", read_timeout: @timeout) do |http|
        http.request(request)
      end
      data = begin
        JSON.parse(response.body.to_s)
      rescue JSON::ParserError
        nil
      end
      return data if response.is_a?(Net::HTTPSuccess)

      detail = data.is_a?(Hash) ? data : {}
      raise ApiError.new(response.code.to_i, detail["error"] || "http_error", detail["message"] || response.body.to_s[0, 200])
    end
  end
end
