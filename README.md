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
result = client.search(fly_from="LON", fly_to="IST")
print(result)
```

### JavaScript / TypeScript

```bash
npm install github:maviapi-sdks/flightlist-unofficial-sdk
```

```javascript
import { FlightlistClient } from "flightlist-unofficial-sdk";

const client = new FlightlistClient(); // or new FlightlistClient({ apiKey: "mvk_live_..." })
const result = await client.search({ fly_from: "LON", fly_to: "IST" });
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
	result, err := client.Search(context.Background(), flightlist.Params{"fly_from": "LON", "fly_to": "IST"})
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
$result = $client->search(fly_from: 'LON', fly_to: 'IST');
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
result = client.search(fly_from: "LON", fly_to: "IST")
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
        String json = client.search(Map.of("fly_from", "LON", "fly_to", "IST"));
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
var result = await client.SearchAsync(new Dictionary<string, object?> { ["fly_from"] = "LON", ["fly_to"] = "IST" });
Console.WriteLine(result);
```

## Endpoints

| Endpoint | What it returns | Credits per call |
|---|---|---|
| [`GET /airports`](#get-airports) | Look up airports/cities by name to get their IATA codes, with city, country, region, coordinates and timezone. | 1 |
| [`GET /airports-v2`](#get-airports-v2) | Look up every place the flight search accepts (airports, cities, states, countries, regions, continents) by name or code, with all the matches the source holds. | 1 |
| [`GET /search`](#get-search) | Search one-way flights between two airports/cities across a date range: price, schedules, airlines, per-leg flight numbers and a booking link. | 25 |
| [`GET /search-v2`](#get-search-v2) | Search flights across a date range, one way or return, to a destination or anywhere, with passengers and bags. | 1 |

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
| 429 | `rate_limited` | Too many requests for this key (`rate_limited`), or too many at once for its plan (`concurrency_limited`). Wait the number of seconds in `Retry-After`. |
| 502 | `scrape_failed` | The source site could not be read this time. Retrying later usually works. |

## Endpoint reference

Base URL: `https://api.maviapi.com/v1/sites/flightlist`. API version 2026-11-25. The same contract is in [`openapi.json`](openapi.json).

### `GET /airports`

Look up airports/cities by name to get their IATA codes, with city, country, region, coordinates and timezone.

Methods: `airports` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Airports` (Go) · `AirportsAsync` (C#)

Parameters:

- `q` (string, required): Airport or city name to search. Example: `istanbul`.
- `limit` (integer, optional): Page size. Example: `5`.
- `offset` (integer, optional): Page offset. Example: `0`.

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
    ]
  },
  "cached": false,
  "source": "https://api.tequila.kiwi.com/locations/query",
  "pagination": {
    "total": 2,
    "limit": 5,
    "offset": 0,
    "count": 2,
    "has_more": false
  }
}
```

</details>

### `GET /airports-v2`

Look up every place the flight search accepts (airports, cities, states, countries, regions, continents) by name or code, with all the matches the source holds. Use `code` or `id` as fly_from/fly_to in /search-v2.

Methods: `airports_v2` (Python, Ruby) · `airportsV2` (JavaScript/TypeScript, PHP, Java) · `AirportsV2` (Go) · `AirportsV2Async` (C#)

Parameters:

- `q` (string, required): Place name or code to look up. Example: `london`.
- `types` (string, optional): Only these place types (comma list of: airport, city, subdivision, country, region, continent, autonomous_territory, tourist_region, special, station, bus_station). Default: every type. Example: `airport,city`.
- `locale` (string, optional): Language for place names. One of: `en-US`, `de-DE`, `fr-FR`, `es-ES`, `it-IT`, `tr-TR`, `pt-PT`, `nl-NL`, `pl-PL`, `ru-RU`. Example: `en-US`.
- `limit` (integer, optional): Page size (max 200). Example: `10`.
- `offset` (integer, optional): Page offset into every match the source holds. Example: `0`.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "query": {
      "q": "london",
      "types": [
        null
      ]
    },
    "total": 17,
    "count": 10,
    "locations": [
      {
        "id": "LHR",
        "code": "LHR",
        "icao": "EGLL",
        "name": "Heathrow",
        "type": "airport",
        "city": "London",
        "city_code": "LON",
        "country": "United Kingdom",
        "country_code": "GB",
        "region": "Northern Europe",
        "continent": "Europe",
        "timezone": "Europe/London",
        "lat": 51.4775,
        "lon": -0.461389,
        "rank": 17,
        "matches_term": true
      }
    ]
  },
  "cached": false,
  "source": "https://api.tequila.kiwi.com/locations/query",
  "pagination": {
    "total": 17,
    "limit": 10,
    "offset": 0,
    "count": 10,
    "has_more": true
  }
}
```

</details>

### `GET /search`

Search one-way flights between two airports/cities across a date range: price, schedules, airlines, per-leg flight numbers and a booking link.

Each successful request uses 25 credits.

Methods: `search` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Search` (Go) · `SearchAsync` (C#)

Parameters:

- `fly_from` (string, required): Origin IATA airport or city code. Example: `LON`.
- `fly_to` (string, required): Destination IATA airport or city code. Example: `IST`.
- `date_from` (string, optional): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults to 7 days out. Example: `2026-12-27`.
- `date_to` (string, optional): Latest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults to date_from + 30 days. Example: `2027-01-03`.
- `curr` (string, optional): Currency code. Example: `USD`.
- `adults` (integer, optional): Number of adult passengers. Example: `1`.
- `sort` (string, optional): Sort order. One of: `price`, `duration`, `quality`, `date`. Example: `price`.
- `max_stopovers` (integer, optional): Maximum stopovers per itinerary. Example: `1`.
- `limit` (integer, optional): Page size. Example: `10`.
- `offset` (integer, optional): Page offset. Example: `0`.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "search_id": "a1b2c3",
    "currency": "USD",
    "count": 1,
    "flights": [
      {
        "id": "22f51db8509d0000447bb4d8_0",
        "price": 121,
        "currency": "USD",
        "city_from": "London",
        "city_to": "Istanbul",
        "airport_from": "LGW",
        "airport_to": "SAW",
        "country_from": "United Kingdom",
        "country_to": "Turkey",
        "departure": "2026-07-06T21:50:00.000Z",
        "arrival": "2026-07-07T05:55:00.000Z",
        "duration_seconds": 29100,
        "duration": "8h 5m",
        "stops": 1,
        "airlines": [
          null
        ],
        "seats_available": 3,
        "booking_link": "https://www.kiwi.com/deep?affilid=flightlistflightlistio",
        "segments": [
          {
            "airline": "U2",
            "flight_number": "U28569",
            "operating_carrier": "U2",
            "airport_from": "LGW",
            "airport_to": "DLM",
            "city_from": "London",
            "city_to": "Dalaman",
            "departure": "2026-07-06T21:50:00.000Z",
            "arrival": "2026-07-07T03:50:00.000Z",
            "aircraft": "A320"
          }
        ]
      }
    ]
  },
  "cached": false,
  "source": "https://api.tequila.kiwi.com/v2/search",
  "pagination": {
    "total": 100,
    "limit": 10,
    "offset": 0,
    "count": 10,
    "has_more": true
  }
}
```

</details>

### `GET /search-v2`

Search flights across a date range, one way or return, to a destination or anywhere, with passengers and bags. Returns every itinerary the source holds for the query (about 1,000 one way and 2,000 return at most; narrow with dates, stops, price, cabin, airlines or one_per_city).

Methods: `search_v2` (Python, Ruby) · `searchV2` (JavaScript/TypeScript, PHP, Java) · `SearchV2` (Go) · `SearchV2Async` (C#)

Parameters:

- `fly_from` (string, required): Origin: IATA airport or city code, ISO country code, or an `id` from /airports-v2 (comma list allowed; `city:LON` also accepted). Example: `LON`.
- `fly_to` (string, optional): Destination in the same forms as fly_from. Leave it out (or send `anywhere`) to search every destination. Example: `IST`.
- `date_from` (string, optional): Earliest departure date (yyyy-mm-dd or dd/mm/yyyy). Defaults to 7 days out; a past window rolls forward to today. Example: `2027-01-10`.
- `date_to` (string, optional): Latest departure date. Defaults to date_from + 30 days. Example: `2027-01-20`.
- `return_from` (string, optional): Earliest return date. Any return input makes it a return trip. Example: `2027-01-15`.
- `return_to` (string, optional): Latest return date. Defaults to return_from. Example: `2027-01-30`.
- `nights_from` (integer, optional): Return trip: fewest nights at the destination (0-60). Example: `3`.
- `nights_to` (integer, optional): Return trip: most nights at the destination (up to 60). Example: `7`.
- `adults` (integer, optional): Adult passengers (1-9). Example: `2`.
- `children` (integer, optional): Child passengers (0-8). Example: `1`.
- `infants` (integer, optional): Infants on lap (at most one per adult). Example: `1`.
- `hold_bags` (integer, optional): Checked bags for the group (at most 2 per adult or child). Example: `1`.
- `hand_bags` (integer, optional): Cabin bags for the group (at most 1 per adult or child). Example: `2`.
- `cabin` (string, optional): Cabin class: M economy, W premium economy, C business, F first. One of: `M`, `W`, `C`, `F`. Example: `M`.
- `max_stopovers` (integer, optional): Most stops per direction (0 = direct only). One of: `0`, `1`, `2`, `3`, `4`. Example: `2`.
- `sort` (string, optional): Sort order. One of: `price`, `quality`, `duration`, `date`. Example: `price`.
- `curr` (string, optional): Currency code. Example: `USD`.
- `price_to` (integer, optional): Maximum total price. Example: `5000`.
- `max_fly_duration` (integer, optional): Maximum flight time per direction, in hours (1-60). Example: `24`.
- `select_airlines` (string, optional): Only these airlines (comma-separated 2-character codes). Example: `TK,PC,W6,U2,FR,BA,LS`.
- `one_per_city` (boolean, optional): Keep only the cheapest itinerary per destination city: the broad view of an anywhere search. Example: `false`.
- `limit` (integer, optional): Page size (max 200). The source holds about 1,000 itineraries one way and 2,000 return per query and has no paging of its own; narrow the query to reach rows past that. Example: `10`.
- `offset` (integer, optional): Page offset into the itineraries the source returned. Example: `0`.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "search_id": "d94720ad-f11a-496a-b822-5addeab2e30b",
    "currency": "USD",
    "query": {
      "fly_from": "LON",
      "fly_to": "IST",
      "anywhere": false,
      "trip": "return",
      "date_from": "10/01/2027",
      "date_to": "20/01/2027",
      "return_from": "15/01/2027",
      "return_to": "30/01/2027",
      "nights_from": 3,
      "nights_to": 7,
      "passengers": {
        "adults": 2,
        "children": 1,
        "infants": 1
      }
    },
    "total": 2084,
    "destinations": 1,
    "count": 10,
    "flights": [
      {
        "id": "032d008e515c0000318a87d5_0",
        "price": 460,
        "currency": "USD",
        "fare": {
          "adults": 153.33,
          "children": 153.33,
          "infants": 0
        },
        "city_from": "London",
        "city_code_from": "LON",
        "city_to": "Istanbul",
        "city_code_to": "IST",
        "airport_from": "STN",
        "airport_to": "SAW",
        "country_from": "United Kingdom",
        "country_code_from": "GB",
        "country_to": "Turkey",
        "country_code_to": "TR",
        "departure": "2027-01-11T09:30:00.000Z",
        "arrival": "2027-01-11T15:15:00.000Z",
        "return_departure": "2027-01-14T11:10:00.000Z",
        "return_arrival": "2027-01-14T13:00:00.000Z",
        "nights_in_dest": 3,
        "duration_seconds": 13500,
        "duration": "3h 45m",
        "return_duration_seconds": 14400,
        "stops": 0,
        "return_stops": 0,
        "airlines": [
          null
        ],
        "seats_available": 9,
        "bags_price": {
          "1": 80.96
        },
        "booking_link": "https://www.kiwi.com/deep?from=STN&to=SAW",
        "segments": [
          {
            "direction": "outbound",
            "airline": "TK",
            "flight_number": "TK1986",
            "operating_carrier": "TK",
            "airport_from": "LHR",
            "airport_to": "IST",
            "city_from": "London",
            "city_to": "Istanbul",
            "departure": "2027-01-11T09:30:00.000Z",
            "arrival": "2027-01-11T15:20:00.000Z",
            "aircraft": "A321"
          }
        ]
      }
    ]
  },
  "cached": false,
  "source": "https://api.tequila.kiwi.com/v2/search",
  "pagination": {
    "total": 2084,
    "limit": 10,
    "offset": 0,
    "count": 10,
    "has_more": true
  }
}
```

</details>

## More

- [FlightList API page](https://maviapi.com/apis/flightlist?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist): live examples and the changelog.
- [OpenAPI document](https://api.maviapi.com/v1/apis/flightlist/openapi.json) and [Postman collection](https://api.maviapi.com/v1/apis/flightlist/postman.json).
- [maviapi MCP server](https://maviapi.com/docs#mcp): the same API as tools for Claude, Cursor and other AI agents.
- [All maviapi APIs](https://maviapi.com/apis?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist). Need a website that is not there? [Ask for it](https://maviapi.com/?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist) and get an API for it.

Other unofficial SDKs: [Airbnb](https://github.com/maviapi-sdks/airbnb-unofficial-sdk) · [Booking.com](https://github.com/maviapi-sdks/booking-unofficial-sdk) · [GetYourGuide](https://github.com/maviapi-sdks/getyourguide-unofficial-sdk) · [Google Search](https://github.com/maviapi-sdks/google-search-unofficial-sdk) · [Kiwi.com](https://github.com/maviapi-sdks/kiwi-unofficial-sdk) · [MarineTraffic](https://github.com/maviapi-sdks/marinetraffic-unofficial-sdk) · [Speedtest](https://github.com/maviapi-sdks/speedtest-unofficial-sdk) · [Trainline](https://github.com/maviapi-sdks/trainline-unofficial-sdk) · [Trendyol](https://github.com/maviapi-sdks/trendyol-unofficial-sdk) · [Tripadvisor](https://github.com/maviapi-sdks/tripadvisor-unofficial-sdk) · [Yemeksepeti](https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk)

## License

MIT. See [LICENSE](LICENSE).
