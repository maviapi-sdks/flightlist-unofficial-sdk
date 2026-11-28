"""Unofficial FlightList API client for Python.

Cheap one-way flight search across any date range — fares, schedules, airlines and per-leg flight numbers, plus airport/IATA lookup. Mirrors flightlist.io search surface.

Not affiliated with FlightList. Endpoint reference: https://maviapi.com/apis/flightlist
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, Optional

__version__ = "0.1.0"
__all__ = ["FlightlistClient", "ApiError", "DEMO_KEY"]

DEMO_KEY = "mvk_test_playground_5f3c1a8d"


class ApiError(Exception):
    """An error status answered by the API."""

    def __init__(self, status: int, code: str, message: str) -> None:
        super().__init__(f"{status} {code}: {message}")
        self.status = status
        self.code = code
        self.message = message


class FlightlistClient:
    """FlightList API client.

    With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    shared demo key.
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        *,
        base_url: Optional[str] = None,
        timeout: float = 120.0,
    ) -> None:
        self.api_key = api_key or os.environ.get("MAVIAPI_API_KEY") or DEMO_KEY
        root = base_url or os.environ.get("MAVIAPI_BASE_URL") or "https://api.maviapi.com"
        self.base_url = root.rstrip("/") + "/v1/sites/flightlist"
        self.timeout = timeout

    def airports(self, *, q: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Airports whose name or city matches a search term, with their IATA and ICAO codes,
        city and city code, country, region, continent, timezone and coordinates.

        Each successful request uses 5 credits.

        Parameters:
          q (string): airport or city name to search, e.g. "istanbul"
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/airports", {"q": q, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def airports_v2(self, *, q: Optional[str] = None, types: Optional[str] = None, locale: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Every place the flight search accepts (airports, cities, states, countries, regions,
        continents, tourist regions, stations...) matching a name or code, in the source's
        relevance order. Each has an `id` and `code` usable as fly_from/fly_to in
        /search-v2, plus city, country, region, continent, timezone, coordinates, popularity
        rank and whether its name actually contains the term (`matches_term`; false for
        related places the source suggests).

        Each successful request uses 5 credits.

        Parameters:
          q (string): place name or code to look up, e.g. "london"
          types (string): only these place types, comma list of airport, city,
            subdivision, country, region, continent, autonomous_territory, tourist_region,
            special, station, bus_station (default: every type)
          locale (string): language for place names. One of: en-US, de-DE, fr-FR, es-ES,
            it-IT, tr-TR, pt-PT, nl-NL, pl-PL, ru-RU
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/airports-v2", {"q": q, "types": types, "locale": locale, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def search(self, *, fly_from: Optional[str] = None, fly_to: Optional[str] = None, date_from: Optional[str] = None, date_to: Optional[str] = None, curr: Optional[str] = None, adults: Optional[int] = None, sort: Optional[str] = None, max_stopovers: Optional[int] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        One-way flights between two airports or cities over a range of departure dates:
        total price, departure and arrival (local time with UTC offset), duration, stops,
        airlines, seats left, a booking link and every leg with its flight number. City
        codes cover all of the city's airports. The list holds the first 100 itineraries for
        the route and dates in the chosen sort (e.g. the 100 cheapest).

        Each successful request uses 5 credits.

        Parameters:
          fly_from (string): origin IATA airport or city code, e.g. "LON" (a code shared
            by a city and its airport means the city)
          fly_to (string): destination IATA airport or city code, e.g. "IST"
          date_from (string): earliest departure date, yyyy-mm-dd or dd/mm/yyyy (default:
            7 days from today)
          date_to (string): latest departure date, yyyy-mm-dd or dd/mm/yyyy (default:
            date_from + 30 days)
          curr (string): currency code for prices, e.g. "USD", "EUR"
          adults (integer): number of adult passengers (1-9); price is for all of them
          sort (string): order of the list: price (cheapest first), duration (shortest
            first), quality (best balance of price and time), date (earliest departure
            first). One of: price, duration, quality, date
          max_stopovers (integer): most stopovers per itinerary (0 = direct only)
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/search", {"fly_from": fly_from, "fly_to": fly_to, "date_from": date_from, "date_to": date_to, "curr": curr, "adults": adults, "sort": sort, "max_stopovers": max_stopovers, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def search_v2(self, *, fly_from: Optional[str] = None, fly_to: Optional[str] = None, date_from: Optional[str] = None, date_to: Optional[str] = None, return_from: Optional[str] = None, return_to: Optional[str] = None, nights_from: Optional[int] = None, nights_to: Optional[int] = None, adults: Optional[int] = None, children: Optional[int] = None, infants: Optional[int] = None, hold_bags: Optional[int] = None, hand_bags: Optional[int] = None, cabin: Optional[str] = None, max_stopovers: Optional[int] = None, sort: Optional[str] = None, curr: Optional[str] = None, price_to: Optional[int] = None, max_fly_duration: Optional[int] = None, select_airlines: Optional[str] = None, one_per_city: Optional[bool] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Flight itineraries over a range of dates, one way or return, to a destination or
        anywhere, priced for the given passengers and bags. Each itinerary has its total
        price (with a per-passenger split), origin and destination airport/city/country,
        departure and arrival times (local time with UTC offset), return times, nights at
        the destination, durations, stops, airlines, seats left, the price of one checked
        bag (`bags_price` key "1"), a booking link and every leg (direction, flight number,
        carrier, airports, times). The list holds every itinerary found, up to 50 per
        departure day; narrow with dates, stops, price, cabin, airlines or one_per_city.

        Each successful request uses 5 credits.

        Parameters:
          fly_from (string): origin: IATA airport or city code, ISO country code, or an id
            from /airports-v2; comma list allowed; "city:LON" / "airport:IST" force the type
            (a bare 3-letter code means the airport when one has it, else the city)
          fly_to (string): destination in the same forms; leave out or send "anywhere" to
            search every destination
          date_from (string): earliest departure date, yyyy-mm-dd or dd/mm/yyyy (default:
            7 days from today; a past date rolls forward to today)
          date_to (string): latest departure date (default: date_from + 30 days)
          return_from (string): earliest return date; any return input (return_from,
            return_to, nights_from, nights_to) makes it a return trip
          return_to (string): latest return date (default: return_from)
          nights_from (integer): return trip: fewest nights at the destination (0-60)
          nights_to (integer): return trip: most nights at the destination (up to 60)
          adults (integer): adult passengers (1-9)
          children (integer): child passengers (0-8)
          infants (integer): infants on lap (at most one per adult)
          hold_bags (integer): checked bags for the whole group (at most 2 per adult or
            child)
          hand_bags (integer): cabin bags for the whole group (at most 1 per adult or
            child)
          cabin (string): cabin class: M economy (default), W premium economy, C business,
            F first. One of: M, W, C, F
          max_stopovers (integer): most stops per direction (0 = direct only). One of: 0,
            1, 2, 3, 4
          sort (string): order of the list: price (cheapest first), quality (the source's
            ranking), duration (shortest first), date (earliest departure first). One of:
            price, quality, duration, date
          curr (string): currency code for prices, e.g. "USD", "EUR"
          price_to (integer): maximum total price
          max_fly_duration (integer): maximum flight time per direction, in hours (1-60)
          select_airlines (string): only itineraries flown entirely by these airlines,
            comma-separated 2-character codes, e.g. "TK,PC"
          one_per_city (boolean): keep only the cheapest itinerary per destination city
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/search-v2", {"fly_from": fly_from, "fly_to": fly_to, "date_from": date_from, "date_to": date_to, "return_from": return_from, "return_to": return_to, "nights_from": nights_from, "nights_to": nights_to, "adults": adults, "children": children, "infants": infants, "hold_bags": hold_bags, "hand_bags": hand_bags, "cabin": cabin, "max_stopovers": max_stopovers, "sort": sort, "curr": curr, "price_to": price_to, "max_fly_duration": max_fly_duration, "select_airlines": select_airlines, "one_per_city": one_per_city, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def _get(self, path: str, params: Dict[str, Any]) -> Dict[str, Any]:
        query = {}
        for name, value in params.items():
            if value is None:
                continue
            text = str(value).lower() if isinstance(value, bool) else str(value)
            token = "{" + name + "}"
            if token in path:
                path = path.replace(token, urllib.parse.quote(text, safe=""))
            else:
                query[name] = text
        url = self.base_url + path + ("?" + urllib.parse.urlencode(query) if query else "")
        request = urllib.request.Request(
            url,
            headers={
                "Authorization": "Bearer " + self.api_key,
                "Accept": "application/json",
                "User-Agent": "flightlist-unofficial-sdk/0.1.0 (python)",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                return json.loads(response.read())
        except urllib.error.HTTPError as error:
            body = error.read().decode("utf-8", "replace")
            try:
                detail = json.loads(body)
            except ValueError:
                detail = None
            if not isinstance(detail, dict):
                detail = {}
            raise ApiError(
                error.code,
                str(detail.get("error", "http_error")),
                str(detail.get("message", body[:200])),
            ) from None
