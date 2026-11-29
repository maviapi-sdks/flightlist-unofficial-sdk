# FlightList Unofficial SDK

Unofficial **FlightList API** client for Python, JavaScript/TypeScript, Go, PHP, Ruby, Java and C#. Cheap one-way flight search across any date range — fares, schedules, airlines and per-leg flight numbers, plus airport/IATA lookup. Mirrors flightlist.io search surface.

- **4 endpoints**, each returning JSON, with one method per endpoint in every language.
- **Works with no setup.** With no key, a client uses a shared demo key (30 requests a minute and 300 a day per network).
- **Your own key lifts the limit.** [Create a free key](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist): a 7-day trial with 5,000 credits, no card.
- **Kept working.** The API is hosted by [maviapi](https://maviapi.com/apis/flightlist?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist), which monitors it and repairs it when the website changes.

> This project is not affiliated with, endorsed by or sponsored by FlightList (flightlist.io). All trademarks belong to their owners.

## Quick start

### Python

```bash
pip install "git+https://github.com/maviapi-sdks/flightlist-unofficial-sdk#subdirectory=python"
```

```python
from flightlist_sdk import FlightlistClient

client = FlightlistClient()  # or FlightlistClient("mvk_live_...")
result = client.search(fly_from="LON")
print(result)
```

### JavaScript / TypeScript

```bash
npm install github:maviapi-sdks/flightlist-unofficial-sdk
```

```javascript
import { FlightlistClient } from "flightlist-unofficial-sdk";

const client = new FlightlistClient(); // or new FlightlistClient({ apiKey: "mvk_live_..." })
const result = await client.search({ fly_from: "LON" });
console.log(result);
```

### Go

```bash
go get github.com/maviapi-sdks/flightlist-unofficial-sdk
```

```go
package main

import (
	"context"
	"fmt"
	"log"

	flightlist "github.com/maviapi-sdks/flightlist-unofficial-sdk"
)

func main() {
	client := flightlist.New("") // or flightlist.New("mvk_live_...")
	result, err := client.Search(context.Background(), flightlist.Params{"fly_from": "LON"})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(result))
}
```

### PHP

```bash
composer config repositories.flightlist-unofficial-sdk vcs https://github.com/maviapi-sdks/flightlist-unofficial-sdk
composer require maviapi-sdks/flightlist-unofficial-sdk:dev-main
```

```php
<?php

require 'vendor/autoload.php';

use FlightlistSdk\FlightlistClient;

$client = new FlightlistClient(); // or new FlightlistClient('mvk_live_...')
$result = $client->search(fly_from: 'LON');
print_r($result);
```

### Ruby

```ruby
# Gemfile
gem "flightlist_sdk", git: "https://github.com/maviapi-sdks/flightlist-unofficial-sdk", branch: "main"
```

```ruby
require "flightlist_sdk"

client = FlightlistSdk::Client.new # or FlightlistSdk::Client.new(api_key: "mvk_live_...")
result = client.search(fly_from: "LON")
puts result
```

### Java

```xml
<!-- pom.xml: the JitPack repository, then the dependency -->
<repository>
  <id>jitpack.io</id>
  <url>https://jitpack.io</url>
</repository>

<dependency>
  <groupId>com.github.maviapi-sdks</groupId>
  <artifactId>flightlist-unofficial-sdk</artifactId>
  <version>main-SNAPSHOT</version>
</dependency>
```

The client is one file with no dependencies, so you can also copy [`FlightlistClient.java`](java/src/main/java/com/maviapi/flightlist/FlightlistClient.java) into your project.

```java
import com.maviapi.flightlist.FlightlistClient;
import java.util.Map;

public class Example {
    public static void main(String[] args) {
        FlightlistClient client = new FlightlistClient(); // or new FlightlistClient("mvk_live_...")
        String json = client.search(Map.of("fly_from", "LON"));
        System.out.println(json);
    }
}
```

### C#

```bash
git clone https://github.com/maviapi-sdks/flightlist-unofficial-sdk
dotnet add reference flightlist-unofficial-sdk/csharp/FlightlistSdk.csproj
```

The client is one file with no dependencies, so you can also copy [`FlightlistClient.cs`](csharp/FlightlistClient.cs) into your project.

```csharp
using FlightlistSdk;

var client = new FlightlistClient(); // or new FlightlistClient("mvk_live_...")
var result = await client.SearchAsync(new Dictionary<string, object?> { ["fly_from"] = "LON" });
Console.WriteLine(result);
```

## Endpoints

| Endpoint | What it returns | Credits per call |
|---|---|---|
| [`GET /airports`](#get-airports) | Airports whose name or city matches a search term, with their IATA and ICAO codes, city and city code, country, region, continent, timezone and coordinates. | 5 |
| [`GET /airports-v2`](#get-airports-v2) | Every place the flight search accepts (airports, cities, states, countries, regions, continents, tourist regions, stations...) matching a name or code, in the source's relevance order. | 5 |
| [`GET /search`](#get-search) | One-way flights between two airports or cities over a range of departure dates: total price, departure and arrival (local time with UTC offset), duration, stops, airlines, seats left, a booking link and every leg with its flight number. | 5 |
| [`GET /search-v2`](#get-search-v2) | Flight itineraries over a range of dates, one way or return, to a destination or anywhere, priced for the given passengers and bags. | 5 |

Try each one in the browser on the [FlightList API page](https://maviapi.com/apis/flightlist?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist).

## Authentication

A client takes the key you give it. With none, it reads the `MAVIAPI_API_KEY` environment variable, and then uses the shared demo key (30 requests a minute and 300 a day per network). To get your own, [sign up](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist) and create a key on the [keys page](https://maviapi.com/dashboard/keys). A successful request uses the credits its endpoint lists; a failed request is free. Plans are on the [pricing page](https://maviapi.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist).

## Errors

A request the API answers with an error status raises an `ApiError` (in Go, returns an `*Error`) with the HTTP status, a machine-readable code and a message. In Java it carries the status and the response body.

| Status | Code | Meaning |
|---|---|---|
| 400 | `bad_request` | A parameter is missing or cannot be used (`bad_request`), or, with the `x-maviapi-strict: 1` request header, a query param the operation does not take was sent (`unknown_param`, with the names in `params`). |
| 401 | `missing_api_key` | No API key was sent, or the key is invalid or revoked (`missing_api_key`, `invalid_api_key`). |
| 402 | `credit_limit_reached` | The plan's credits for this period are used up. |
| 403 | `account_banned` | The account that owns the key is suspended. |
| 410 | `cursor_expired` | The stored copy of the list this cursor walks is gone. Start the list again without cursor. |
| 429 | `rate_limited` | Too many requests for this key (`rate_limited`), or too many at once for its plan (`concurrency_limited`). Wait the number of seconds in `Retry-After`. |
| 502 | `scrape_failed` | The source site could not be read this time. Retrying later usually works. |

## Endpoint reference

Base URL: `https://api.maviapi.com/v1/sites/flightlist`. API version 2026-11-27. The same contract is in [`openapi.json`](openapi.json).

### `GET /airports`

Airports whose name or city matches a search term, with their IATA and ICAO codes, city and city code, country, region, continent, timezone and coordinates.

Each successful request uses 5 credits.

Methods: `airports` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Airports` (Go) · `AirportsAsync` (C#)

Parameters:

- `q` (string, optional): airport or city name to search, e.g. "istanbul". Example: `istanbul`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "count": 2,
    "locations": [
      {
        "code": "IST",
        "icao": "LTBA",
        "name": "Istanbul Airport",
        "type": "airport",
        "city": "Istanbul",
        "city_code": "IST",
        "country": "Turkey",
        "country_code": "TR",
        "region": "Western Asia",
        "continent": "Asia",
        "timezone": "Europe/Istanbul",
        "lat": 41.275278,
        "lon": 28.751944
      }
    ],
    "pagination": {
      "count": 2,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T21:08:56.289Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /airports-v2`

Every place the flight search accepts (airports, cities, states, countries, regions, continents, tourist regions, stations...) matching a name or code, in the source's relevance order. Each has an `id` and `code` usable as fly_from/fly_to in /search-v2, plus city, country, region, continent, timezone, coordinates, popularity rank and whether its name actually contains the term (`matches_term`; false for related places the source suggests).

Each successful request uses 5 credits.

Methods: `airports_v2` (Python, Ruby) · `airportsV2` (JavaScript/TypeScript, PHP, Java) · `AirportsV2` (Go) · `AirportsV2Async` (C#)

Parameters:

- `q` (string, optional): place name or code to look up, e.g. "london". Example: `london`.
- `types` (string, optional): only these place types, comma list of airport, city, subdivision, country, region, continent, autonomous_territory, tourist_region, special, station, bus_station (default: every type).
- `locale` (string, optional): language for place names. One of: `en-US`, `de-DE`, `fr-FR`, `es-ES`, `it-IT`, `tr-TR`, `pt-PT`, `nl-NL`, `pl-PL`, `ru-RU`. Example: `en-US`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "query": {
      "q": "london",
      "types": [
        "airport"
      ]
    },
    "total": 17,
    "count": 17,
    "locations": [
      {
        "id": "london_gb",
        "code": "LON",
        "icao": null,
        "name": "London",
        "type": "city",
        "city": null,
        "city_code": null,
        "country": "United Kingdom",
        "country_code": "GB",
        "region": "Northern Europe",
        "continent": "Europe",
        "timezone": "Europe/London",
        "lat": 51.507351,
        "lon": -0.127758,
        "rank": 11,
        "matches_term": true
      }
    ],
    "pagination": {
      "count": 17,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T21:08:57.100Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /search`

One-way flights between two airports or cities over a range of departure dates: total price, departure and arrival (local time with UTC offset), duration, stops, airlines, seats left, a booking link and every leg with its flight number. City codes cover all of the city's airports. The list holds the first 100 itineraries for the route and dates in the chosen sort (e.g. the 100 cheapest).

Each successful request uses 5 credits.

Methods: `search` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Search` (Go) · `SearchAsync` (C#)

Parameters:

- `fly_from` (string, optional): origin IATA airport or city code, e.g. "LON" (a code shared by a city and its airport means the city). Example: `LON`.
- `fly_to` (string, optional): destination IATA airport or city code, e.g. "IST". Example: `IST`.
- `date_from` (string, optional): earliest departure date, yyyy-mm-dd or dd/mm/yyyy (default: 7 days from today).
- `date_to` (string, optional): latest departure date, yyyy-mm-dd or dd/mm/yyyy (default: date_from + 30 days).
- `curr` (string, optional): currency code for prices, e.g. "USD", "EUR". Example: `USD`.
- `adults` (integer, optional): number of adult passengers (1-9); price is for all of them. Example: `1`.
- `sort` (string, optional): order of the list: price (cheapest first), duration (shortest first), quality (best balance of price and time), date (earliest departure first). One of: `price`, `duration`, `quality`, `date`. Example: `price`.
- `max_stopovers` (integer, optional): most stopovers per itinerary (0 = direct only). Example: `2`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "search_id": "91da5e9f64ae49068a4245c8b76c2eb4",
    "currency": "USD",
    "count": 100,
    "flights": [
      {
        "id": "91da5e9f64ae49068a4245c8b76c2eb4_0",
        "price": 71,
        "currency": "USD",
        "city_from": "London",
        "city_to": "Istanbul",
        "airport_from": "SEN",
        "airport_to": "SAW",
        "country_from": "United Kingdom",
        "country_to": "Turkey",
        "departure": "2026-12-31T13:05:00+00:00",
        "arrival": "2027-01-01T01:00:00+03:00",
        "duration_seconds": 32100,
        "duration": "8h 55m",
        "stops": 1,
        "airlines": [
          "U2"
        ],
        "seats_available": null,
        "booking_link": "https://www.kiwi.com/en/booking/?direct=true&locale=en&currency=usd&passengers=1-0-0&token=HZTxdVuOcv9-C9KC_SKua_kikWYeyjjUIx7A5uRWjtq30X7EbJffc5X3VR5tNJp079z48gQww_uHKlR_RG7JOM20WUnZ5hw-yNtxEa4rRfIU8768-0Zrfg1MpA7bsotnZQ-5MJ_jrHzdf8OmPHPBsU4rI26kST5GjHq4Snm9UmIgkSD-8b0Hmy2DLmDANPtAlA4Fch57tE5XGK7iaCjTTd2wcuU5mvltV1n2YNQ2-Zue-4hwSPMVks___HnR9tEn2w8c1nunGpi-G2f1mKY_Bn4g1xM5DT5wnhR8RGU8ku7rlxVwLpFx4ylPen5w3m0YyuyyzCexes6r-lHjhRzMR9U1yAfCZ4wpq_oAHPCeT7aeem_P92Kj-S9A9r1angMjX2i21Ji_pqG-UKXniPYOp1Z3JnQxISi-4CjBcAw2FawbKKcVkhH4hPGw5HsyhZwn-DfQp_tZbEWWSnb-doBuJi0664tuJo4yfbvCWoEnMDxE3ZFV5ueMZc49vGNaUGYWeyRFQfJv_7B4qdapMwbyfNAdCZYHt5XE6s_tGlszaDJ0GkQVPShPBCkeSraTvdsOrgf3oASSbVK7OU2O88uXd6W7MDceOWQH5-ZJyDRWiHipeyhv_cR0XPht3SbRyGBiagyR_TKBpBXvhJLwD-35eZ_EINhAS_RcrRFVz2kFG4W5BrxP6xyZTX0hm6RqFTgtm4YHgonaXYtruhhAY5iX21TDe7gleSM0N8WEcu_M3vrg4cksBDS2o9pOWeeUz72kyZa_aGklHhn5w_4REVT42JYfr05ii8d9n5EREfb7qUEjBH9drhEwBMUtJrH9tl9gyIPQWQQyxGjakuWlHoF9ipfV2iwx0j8vXbOYCAeJ-Ut4ePh3lYYBROBS54D-htyymm4PCXUwkqInq3SwO2r4sEuairwyoPs4ixrbzUw4mStX5gDVofhIhe6DBAKd7RElTsEw0xN9fPKi4iLfX47CRv8UV_OFiUtkVLO7-kay6MhkqWS7PAn10l8dqBeOCiRooCAcf_Lk7iWkaTQWXybPlqkbTX399wMsZxaGniqzfzE33JSTlfF_GKdl-0uqrstNyaeBPNSUT-aFFcIjK4TTUZDqlPnnQ_sQlHyHSv-OXcUvytIt-wn4k5kVRKRajmaRbD_lzzEDdbQGQvfTx1iZrjPQATu55qujI5iUzF6N_Repu5V8nW531mpZ5oAla1ZhUHbHnQeqZKdMDRzJcTghg01l1Rt2uMI9Z54wKBUZ96m2vErL1rTtSiflzA4kLI9Kw&searchType=oneWay&searchBags=0.0",
        "segments": [
          {
            "airline": "U2",
            "flight_number": "U25709",
            "operating_carrier": "U2",
            "airport_from": "SEN",
            "airport_to": "AYT",
            "city_from": "London",
            "city_to": "Antalya",
            "departure": "2026-12-31T13:05:00+00:00",
            "arrival": "2026-12-31T20:10:00+03:00",
            "aircraft": null
          }
        ]
      }
    ],
    "pagination": {
      "count": 100,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T21:09:08.239Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /search-v2`

Flight itineraries over a range of dates, one way or return, to a destination or anywhere, priced for the given passengers and bags. Each itinerary has its total price (with a per-passenger split), origin and destination airport/city/country, departure and arrival times (local time with UTC offset), return times, nights at the destination, durations, stops, airlines, seats left, the price of one checked bag (`bags_price` key "1"), a booking link and every leg (direction, flight number, carrier, airports, times). The list holds every itinerary found, up to 50 per departure day; narrow with dates, stops, price, cabin, airlines or one_per_city.

Each successful request uses 5 credits.

Methods: `search_v2` (Python, Ruby) · `searchV2` (JavaScript/TypeScript, PHP, Java) · `SearchV2` (Go) · `SearchV2Async` (C#)

Parameters:

- `fly_from` (string, optional): origin: IATA airport or city code, ISO country code, or an id from /airports-v2; comma list allowed; "city:LON" / "airport:IST" force the type (a bare 3-letter code means the airport when one has it, else the city). Example: `LON`.
- `fly_to` (string, optional): destination in the same forms; leave out or send "anywhere" to search every destination.
- `date_from` (string, optional): earliest departure date, yyyy-mm-dd or dd/mm/yyyy (default: 7 days from today; a past date rolls forward to today).
- `date_to` (string, optional): latest departure date (default: date_from + 30 days).
- `return_from` (string, optional): earliest return date; any return input (return_from, return_to, nights_from, nights_to) makes it a return trip.
- `return_to` (string, optional): latest return date (default: return_from).
- `nights_from` (integer, optional): return trip: fewest nights at the destination (0-60).
- `nights_to` (integer, optional): return trip: most nights at the destination (up to 60).
- `adults` (integer, optional): adult passengers (1-9). Example: `1`.
- `children` (integer, optional): child passengers (0-8). Example: `0`.
- `infants` (integer, optional): infants on lap (at most one per adult). Example: `0`.
- `hold_bags` (integer, optional): checked bags for the whole group (at most 2 per adult or child). Example: `0`.
- `hand_bags` (integer, optional): cabin bags for the whole group (at most 1 per adult or child). Example: `0`.
- `cabin` (string, optional): cabin class: M economy (default), W premium economy, C business, F first. One of: `M`, `W`, `C`, `F`. Example: `M`.
- `max_stopovers` (integer, optional): most stops per direction (0 = direct only). One of: `0`, `1`, `2`, `3`, `4`. Example: `2`.
- `sort` (string, optional): order of the list: price (cheapest first), quality (the source's ranking), duration (shortest first), date (earliest departure first). One of: `price`, `quality`, `duration`, `date`. Example: `price`.
- `curr` (string, optional): currency code for prices, e.g. "USD", "EUR". Example: `USD`.
- `price_to` (integer, optional): maximum total price.
- `max_fly_duration` (integer, optional): maximum flight time per direction, in hours (1-60).
- `select_airlines` (string, optional): only itineraries flown entirely by these airlines, comma-separated 2-character codes, e.g. "TK,PC".
- `one_per_city` (boolean, optional): keep only the cheapest itinerary per destination city. Example: `false`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "search_id": "7914e2a50b31457ca48abc884882b299",
    "currency": "USD",
    "query": {
      "fly_from": "LON",
      "fly_to": null,
      "anywhere": true,
      "trip": "oneway",
      "date_from": "04/12/2026",
      "date_to": "03/01/2027",
      "return_from": null,
      "return_to": null,
      "nights_from": null,
      "nights_to": null,
      "passengers": {
        "adults": 1,
        "children": 0,
        "infants": 0
      }
    },
    "total": 1550,
    "destinations": 38,
    "count": 1550,
    "flights": [
      {
        "id": "ItineraryOneWay:eyJwcm92aWRlcnMiOiJLSVdJLUJBU0lDOktJV0kiLCJyb3V0ZV9kYXRhIjoiUks6NTk2OlNUTjoxNzk2NTQyODAwOkVESToxNzk2NTQ3NjAwOmVjb25vbXk6RmFsc2U6OjpSSyIsInByaWNlIjoiMjEifQ==",
        "price": 21,
        "currency": "USD",
        "fare": {
          "adults": 21,
          "children": 0,
          "infants": 0
        },
        "city_from": "London",
        "city_code_from": "LON",
        "city_to": "Edinburgh",
        "city_code_to": "EDI",
        "airport_from": "STN",
        "airport_to": "EDI",
        "country_from": "United Kingdom",
        "country_code_from": "GB",
        "country_to": "United Kingdom",
        "country_code_to": "GB",
        "departure": "2026-12-06T07:40:00+00:00",
        "arrival": "2026-12-06T09:00:00+00:00",
        "return_departure": null,
        "return_arrival": null,
        "nights_in_dest": null,
        "duration_seconds": 4800,
        "duration": "1h 20m",
        "return_duration_seconds": null,
        "stops": 0,
        "return_stops": null,
        "airlines": [
          "RK"
        ],
        "seats_available": null,
        "bags_price": {
          "1": 47.69
        },
        "booking_link": "https://www.kiwi.com/en/booking/?direct=true&locale=en&currency=usd&passengers=1-0-0&token=HVtdwBcQkG_GMCsZOyZtFDUUvyZcyUS7g-Xvh8xr9i64CESsyiOGZNBjUpwKwXT1cKUOtnq0tUptpFsgjKh-hp8JiGI-cXzasIGTuXMdGARg_W-pFtBbk5w2cnfP1-Z_9BcKi5yR2y60596XJSjuu-_uPOUggNT4IoHn7KumTxV8TripEhzl-mmPH8dNHg3Uxu6gU9_p0KB7hkolNHCiBhE6h3WKkjSHIcACkChemyeC_7pRvkiqGyo74bF1ppxaExfllt_9756knGTZ71HmDGM0Y-i_fPQeIijecoalmiLXoNFRpEirgxk3gQ9Y33LqtoiFrplOr5_MJoxTjXgozwevgB8f1nA85sdyBr9eLZKboJ5NDEMQXyjIMiZ2gl5tRQTvlu1NDM4Q7ltkv_7R6jTC3jo_-_mQNlXbnF0PGo2TXbYJIy4WYHW8Ui-F4okfyrxkMdIfnDyrB-E1SPVvmTyi5P3Hq28DD3HIh7du4xOu-nDaKKQoyse1j6iCTyySnSaHSUzHxS_Mw8BM-pR3hfifFHGw_I_DHPXtlIqW4ijr5N9TmTCvZ_yMTVcijIJGoZ44v_k4CYL4KldQgOGGZacViD_gk37fu7xPjO7xfj59oiOFDW6-G1VoeSoXSLZLF39skUkXMaqZNxnl6ybmVcSko5Pv4fIerCf89ZfjzNGJGeSqjbKKAhqqyfMkSOriLczaUS2BRNOqTW7RTCOSuIC-cHYbFtOE3hiyrmzqZFB6MrhS9I4DmCvtXyZRCadGUC-nhbKT4s39IOFMhoIKFRnPbpkc4NVilPu81drn6QFTF-FaJwPb4KAq1b54VPTiDkiUyI139qmn9OpzeHNVHpiauMIx9NvQNVlSxpiUVb1k0qplU15DV7zLlk1AUqWYxwzjf8BHyABKgIjMcLdqgQ8c3Q-UeJ_h1kr7tth1FO6ue1qzXy5bi1dZcA6HL370eT2qcIbO2YzZxBF2USbrSZtlZGy14AlnaSBz-uOY4JjYKQk4yIQJkXuf07jzoBWKdQxbVAixQODvtfCXEdcz5Zjqnz-Q6FSziaTdE3cHMQtzQ5BQauLq1EUgh_idaL2C5bUm2bGcJQNbADM8fItRM_IBo1soljFZmWAMz5aBvfux8FZQQsyD2XHpK2doszmFTxYrfGYzKSXhwiDUJ_wqusw%3D%3D&searchType=oneWay&searchBags=0.0",
        "segments": [
          {
            "direction": "outbound",
            "airline": "RK",
            "flight_number": "RK596",
            "operating_carrier": "RK",
            "airport_from": "STN",
            "airport_to": "EDI",
            "city_from": "London",
            "city_to": "Edinburgh",
            "departure": "2026-12-06T07:40:00+00:00",
            "arrival": "2026-12-06T09:00:00+00:00",
            "aircraft": null
          }
        ]
      }
    ],
    "pagination": {
      "count": 1550,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T21:09:13.434Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

## More

- [FlightList API page](https://maviapi.com/apis/flightlist?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist): live examples and the changelog.
- [OpenAPI document](https://api.maviapi.com/v1/apis/flightlist/openapi.json) and [Postman collection](https://api.maviapi.com/v1/apis/flightlist/postman.json).
- [maviapi MCP server](https://maviapi.com/docs#mcp): the same API as tools for Claude, Cursor and other AI agents.
- [All maviapi APIs](https://maviapi.com/apis?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist). Need a website that is not there? [Ask for it](https://maviapi.com/?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist) and get an API for it.

Other unofficial SDKs: [Airbnb](https://github.com/maviapi-sdks/airbnb-unofficial-sdk) · [Booking.com](https://github.com/maviapi-sdks/booking-unofficial-sdk) · [Brave Search](https://github.com/maviapi-sdks/search-brave-unofficial-sdk) · [GetYourGuide](https://github.com/maviapi-sdks/getyourguide-unofficial-sdk) · [Google Search](https://github.com/maviapi-sdks/google-search-unofficial-sdk) · [Kiwi.com](https://github.com/maviapi-sdks/kiwi-unofficial-sdk) · [Madrid Cultural Agenda](https://github.com/maviapi-sdks/madrid-cultural-agenda-unofficial-sdk) · [MarineTraffic](https://github.com/maviapi-sdks/marinetraffic-unofficial-sdk) · [Speedtest](https://github.com/maviapi-sdks/speedtest-unofficial-sdk) · [Trainline](https://github.com/maviapi-sdks/trainline-unofficial-sdk) · [Trendyol](https://github.com/maviapi-sdks/trendyol-unofficial-sdk) · [Tripadvisor](https://github.com/maviapi-sdks/tripadvisor-unofficial-sdk) · [Yemeksepeti](https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk)

## License

MIT. See [LICENSE](LICENSE).
