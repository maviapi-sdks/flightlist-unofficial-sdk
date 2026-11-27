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

    def airports(self, *, q: str, limit: Optional[int] = None, offset: Optional[int] = None) -> Dict[str, Any]:
        """
        Look up airports/cities by name to get their IATA codes, with city, country, region,
        coordinates and timezone.

        Parameters:
          q (string, required): Airport or city name to search
          limit (integer): Page size
          offset (integer): Page offset
        """
        return self._get("/airports", {"q": q, "limit": limit, "offset": offset})

    def airports_v2(self, *, q: str, types: Optional[str] = None, locale: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None) -> Dict[str, Any]:
        """
        Look up every place the flight search accepts (airports, cities, states, countries,
        regions, continents) by name or code, with all the matches the source holds. Use
        `code` or `id` as fly_from/fly_to in /search-v2.

        Parameters:
          q (string, required): Place name or code to look up
          types (string): Only these place types (comma list of: airport, city,
            subdivision, country, region, continent, autonomous_territory, tourist_region,
            special, station, bus_station). Default: every type
          locale (string): Language for place names. One of: en-US, de-DE, fr-FR, es-ES,
            it-IT, tr-TR, pt-PT, nl-NL, pl-PL, ru-RU
          limit (integer): Page size (max 200)
          offset (integer): Page offset into every match the source holds
        """
        return self._get("/airports-v2", {"q": q, "types": types, "locale": locale, "limit": limit, "offset": offset})

    def search(self, *, fly_from: str, fly_to: str, date_from: Optional[str] = None, date_to: Optional[str] = None, curr: Optional[str] = None, adults: Optional[int] = None, sort: Optional[str] = None, max_stopovers: Optional[int] = None, limit: Optional[int] = None, offset: Optional[int] = None) -> Dict[str, Any]:
        """
        Search one-way flights between two airports/cities across a date range: price,
        schedules, airlines, per-leg flight numbers and a booking link.

        Each successful request uses 25 credits.

        Parameters:
          fly_from (string, required): Origin IATA airport or city code
          fly_to (string, required): Destination IATA airport or city code
          date_from (string): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults
            to 7 days out
          date_to (string): Latest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults to
            date_from + 30 days
          curr (string): Currency code
          adults (integer): Number of adult passengers
          sort (string): Sort order. One of: price, duration, quality, date
          max_stopovers (integer): Maximum stopovers per itinerary
          limit (integer): Page size
          offset (integer): Page offset
        """
        return self._get("/search", {"fly_from": fly_from, "fly_to": fly_to, "date_from": date_from, "date_to": date_to, "curr": curr, "adults": adults, "sort": sort, "max_stopovers": max_stopovers, "limit": limit, "offset": offset})

    def search_v2(self, *, fly_from: str, fly_to: Optional[str] = None, date_from: Optional[str] = None, date_to: Optional[str] = None, return_from: Optional[str] = None, return_to: Optional[str] = None, nights_from: Optional[int] = None, nights_to: Optional[int] = None, adults: Optional[int] = None, children: Optional[int] = None, infants: Optional[int] = None, hold_bags: Optional[int] = None, hand_bags: Optional[int] = None, cabin: Optional[str] = None, max_stopovers: Optional[int] = None, sort: Optional[str] = None, curr: Optional[str] = None, price_to: Optional[int] = None, max_fly_duration: Optional[int] = None, select_airlines: Optional[str] = None, one_per_city: Optional[bool] = None, limit: Optional[int] = None, offset: Optional[int] = None) -> Dict[str, Any]:
        """
        Search flights across a date range, one way or return, to a destination or anywhere,
        with passengers and bags. Returns every itinerary the source holds for the query
        (about 1,000 one way and 2,000 return at most; narrow with dates, stops, price,
        cabin, airlines or one_per_city).

        Parameters:
          fly_from (string, required): Origin: IATA airport or city code, ISO country
            code, or an `id` from /airports-v2 (comma list allowed; `city:LON` also
            accepted)
          fly_to (string): Destination in the same forms as fly_from. Leave it out (or
            send `anywhere`) to search every destination
          date_from (string): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults
            to 7 days out; a past window rolls forward to today
          date_to (string): Latest departure date. Defaults to date_from + 30 days
          return_from (string): Earliest return date. Any return input makes it a return
            trip
          return_to (string): Latest return date. Defaults to return_from
          nights_from (integer): Return trip: fewest nights at the destination (0-60)
          nights_to (integer): Return trip: most nights at the destination (up to 60)
          adults (integer): Adult passengers (1-9)
          children (integer): Child passengers (0-8)
          infants (integer): Infants on lap (at most one per adult)
          hold_bags (integer): Checked bags for the group (at most 2 per adult or child)
          hand_bags (integer): Cabin bags for the group (at most 1 per adult or child)
          cabin (string): Cabin class: M economy, W premium economy, C business, F first.
            One of: M, W, C, F
          max_stopovers (integer): Most stops per direction (0 = direct only). One of: 0,
            1, 2, 3, 4
          sort (string): Sort order. One of: price, quality, duration, date
          curr (string): Currency code
          price_to (integer): Maximum total price
          max_fly_duration (integer): Maximum flight time per direction, in hours (1-60)
          select_airlines (string): Only these airlines (comma-separated 2-character
            codes)
          one_per_city (boolean): Keep only the cheapest itinerary per destination city:
            the broad view of an anywhere search
          limit (integer): Page size (max 200). The source holds about 1,000 itineraries
            one way and 2,000 return per query and has no paging of its own; narrow the
            query to reach rows past that
          offset (integer): Page offset into the itineraries the source returned
        """
        return self._get("/search-v2", {"fly_from": fly_from, "fly_to": fly_to, "date_from": date_from, "date_to": date_to, "return_from": return_from, "return_to": return_to, "nights_from": nights_from, "nights_to": nights_to, "adults": adults, "children": children, "infants": infants, "hold_bags": hold_bags, "hand_bags": hand_bags, "cabin": cabin, "max_stopovers": max_stopovers, "sort": sort, "curr": curr, "price_to": price_to, "max_fly_duration": max_fly_duration, "select_airlines": select_airlines, "one_per_city": one_per_city, "limit": limit, "offset": offset})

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
