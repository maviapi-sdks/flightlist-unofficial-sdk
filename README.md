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
| [`GET /places`](#get-places) | Places the flight search accepts (airports, cities, countries, regions and more) matching a name or code. | 5 |
| [`GET /search`](#get-search) | One-way flights between two airports or cities over a range of departure dates, with price, times, stops and booking link. | 5 |
| [`GET /search-flexible`](#get-search-flexible) | Flight itineraries over a range of dates, one way or return, to a destination or anywhere, priced for the given passengers and bags. | 5 |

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

Base URL: `https://api.maviapi.com/v1/sites/flightlist`. API version 2026-12-03. The same contract is in [`openapi.json`](openapi.json).

### `GET /airports`

Airports whose name or city matches a search term, with their IATA and ICAO codes, city and city code, country, region, continent, timezone and coordinates.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `airports` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Airports` (Go) · `AirportsAsync` (C#)

Parameters:

- `q` (string, optional): airport or city name to search, e.g. "istanbul". Example: `istanbul`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "count": 2,
    "locations": [
      {
        "code": "SAW",
        "icao": "LTFJ",
        "name": "Sabiha Gökçen International",
        "type": "airport",
        "city": "Istanbul",
        "city_code": "IST",
        "country": "Turkey",
        "country_code": "TR",
        "region": "Western Asia",
        "continent": "Asia",
        "timezone": "Europe/Istanbul",
        "lat": 40.898611,
        "lon": 29.309167
      }
    ],
    "pagination": {
      "count": 2,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-12-03T11:48:22.744Z",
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
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /places`

Places the flight search accepts (airports, cities, countries, regions and more) matching a name or code.

In the source's relevance order. Each has an id and code usable as fly_from/fly_to in /search-flexible. matches_term is false for related places the source suggests.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `places` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Places` (Go) · `PlacesAsync` (C#)

Parameters:

- `q` (string, optional): place name or code to look up, e.g. "london". Example: `london`.
- `types` (string, optional): only these place types, comma list of airport, city, subdivision, country, region, continent, autonomous_territory, tourist_region, special, station, bus_station (default: every type).
- `locale` (string, optional): language for place names. One of: `en-US`, `de-DE`, `fr-FR`, `es-ES`, `it-IT`, `tr-TR`, `pt-PT`, `nl-NL`, `pl-PL`, `ru-RU`. Example: `en-US`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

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
        "rank": 12,
        "matches_term": true
      }
    ],
    "pagination": {
      "count": 17,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-12-03T11:48:22.849Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /search`

One-way flights between two airports or cities over a range of departure dates, with price, times, stops and booking link.

City codes cover all of the city's airports. The list holds the first 100 itineraries in the chosen sort (e.g. the 100 cheapest). Times are local with UTC offset.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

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
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "search_id": "729fd192604b4eb7bb8d541d26bf1234",
    "currency": "USD",
    "count": 100,
    "flights": [
      {
        "id": "729fd192604b4eb7bb8d541d26bf1234_0",
        "price": 81,
        "currency": "USD",
        "city_from": "London",
        "city_to": "Istanbul",
        "airport_from": "LTN",
        "airport_to": "IST",
        "country_from": "United Kingdom",
        "country_to": "Turkey",
        "departure": "2027-01-06T20:00:00+00:00",
        "arrival": "2027-01-07T09:15:00+03:00",
        "duration_seconds": 36900,
        "duration": "10h 15m",
        "stops": 1,
        "airlines": [
          "W6"
        ],
        "seats_available": null,
        "booking_link": "https://www.kiwi.com/en/booking/?direct=true&locale=en&currency=usd&passengers=1-0-0&token=HbOtj0BBSaRLnN6yoQ5cS6uukmmkpI0rr_c-ImRWAtKxKmtmOx2v7CqE-wZCkNHqF-EaozFqpeGXhMrlsP7KFaI3rYkxByFCfVvkG6zX55cBMhGfd8zXJ7NEdbWgx4wrvTEzPeqk1ZEflk3Yu_17U3rNxMgik5Hg_g76dOECy4T1ITdCuOyo1EnBAsUXAtpczdl4ToYLDT5QttKx6IO46Jn3JiU9McqTeH7SGY2jdP56aHde8i3uKRRdZ9MGV8ip0pwF_myIaun0qp6mnPSPfcSf8S4gCbAoAaEay7ZxUlvFwkYnO4KjJihvf7rP81MoxwxfYuC1f7E9SMEz7zWZSnffjGQAmhFl-d7qB50tLe4L3gGoPe9S-J3PxAx6_f6M_Pn4M-ob9TKWrbd_kYC0sYq1BWuG07i2nMRSz6BoEwRk4a33VRFzCQuqdXkZPexPlYUUMsXsri0WniIXGikjEjMbmzPea61TzWvFqEkgxIGk5AGJBvltqV-LuAhs7DgsATPiy7QvwrVGa4QloDsVHtw7wcuUKHDTVMhiqSZ5tQMdeGe2pW7Asq9FKvHkYlZsQSAw3c-QETQXZ8SldOkQWxgs0TojEpaxUjpkHNG2-InOWPM-LA3aX3NoVWAxbOILJqmLHQ0SVHK6slsVUotHjOsNRYFYvmQlNBZKiGi-m_ASH5YmfEbNm1bsSRVHqh1Zydsa4DFrXgYd0VGzN-CCx8cHcaRQslZDqdrjCBRbDszkN6m8ZYI0KGv15Re4kQpv2F-o-c39Vk9h986eEbnRP8WWRF9ecKX_5a2RD9GEr3oNKutWb-MVvNxeBtjXXGLi2XCUQMW6b5ukZ51Mmi7-Ho_zcK8_GBSAnQlMdKyVOGXElZWH6KNNYLRoUR1MSlAF1L43PKcslBqQ0zXKuekvKUVglL3l5d6f2ZHzlZg31n7fcIRmFy2e--yiPR52e0sToS3JwIQqtLOkKIJz8aLcRhTZjYWIHCcxV8lntPCM4iM-chMCAkplMguxLDLet4oQITt7jvtxd0_px_xCaFVOx14jBTIO7hUirTjsMW5Mvb5oAjeI9tdn4cRoKAeZzd8_NQ7hEBrLfTtpb2YYaZ7YUdYHN4ehw9KlgqYFhe_hGWudHyQLM427baKlUuJQvkeb5CGLdDjOIggH9OWyoOvrpySuLCh43TcYGv1Qn4IM-p9q9QforWVLg79ZMIPXPQGLCTvLo0ypHIfq9DoWQLgtNNWhJCmoQrX-L2ek9DI5BCfQwQO7fYuSeHkN9GkbNxcm2Y7DJZ8DhacTk0D59dyKuhw%3D%3D&searchType=oneWay&searchBags=0.0",
        "segments": [
          {
            "airline": "W6",
            "flight_number": "W62206",
            "operating_carrier": "W6",
            "airport_from": "LTN",
            "airport_to": "BUD",
            "city_from": "London",
            "city_to": "Budapest",
            "departure": "2027-01-06T20:00:00+00:00",
            "arrival": "2027-01-06T23:30:00+01:00",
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
    "fetched_at": "2026-12-03T11:49:00.825Z",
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
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /search-flexible`

Flight itineraries over a range of dates, one way or return, to a destination or anywhere, priced for the given passengers and bags.

Holds every itinerary found, up to 50 per departure day; narrow with dates, stops, price, cabin, airlines or one_per_city. The price of one checked bag is in bags_price under key "1". Times are local with UTC offset.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `search_flexible` (Python, Ruby) · `searchFlexible` (JavaScript/TypeScript, PHP, Java) · `SearchFlexible` (Go) · `SearchFlexibleAsync` (C#)

Parameters:

- `fly_from` (string, optional): origin: IATA airport or city code, ISO country code, or an id from /places; comma list allowed; "city:LON" / "airport:IST" force the type (a bare 3-letter code means the airport when one has it, else the city). Example: `LON`.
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
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "search_id": "84b4c28390314766a0027d9725945e36",
    "currency": "USD",
    "query": {
      "fly_from": "LON",
      "fly_to": null,
      "anywhere": true,
      "trip": "oneway",
      "date_from": "10/12/2026",
      "date_to": "09/01/2027",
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
        "id": "ItineraryOneWay:eyJwcm92aWRlcnMiOiJLSVdJLUJBU0lDOktJV0kiLCJyb3V0ZV9kYXRhIjoiRlI6MjczODpTVE46MTc5ODczNzkwMDpCR1k6MTc5ODc0NDgwMDplY29ub215OkZhbHNlOjo6TVciLCJwcmljZSI6IjIwIn0=",
        "price": 20,
        "currency": "USD",
        "fare": {
          "adults": 20,
          "children": 0,
          "infants": 0
        },
        "city_from": "London",
        "city_code_from": "LON",
        "city_to": "Milan",
        "city_code_to": "MIL",
        "airport_from": "STN",
        "airport_to": "BGY",
        "country_from": "United Kingdom",
        "country_code_from": "GB",
        "country_to": "Italy",
        "country_code_to": "IT",
        "departure": "2026-12-31T17:25:00+00:00",
        "arrival": "2026-12-31T20:20:00+01:00",
        "return_departure": null,
        "return_arrival": null,
        "nights_in_dest": null,
        "duration_seconds": 6900,
        "duration": "1h 55m",
        "return_duration_seconds": null,
        "stops": 0,
        "return_stops": null,
        "airlines": [
          "FR"
        ],
        "seats_available": null,
        "bags_price": {
          "1": 49.72
        },
        "booking_link": "https://www.kiwi.com/en/booking/?direct=true&locale=en&currency=usd&passengers=1-0-0&token=HcQkgBLYnns4GsfsMk5hqLlxKkcoLwYUxOFUkUgsGN5FuH3uisViaWwSPQDeMBpp3fs2P8QY4DWHfP71b0xh2FQEHaljk18FMMsVbx0_So5xNlz00cP43PfRsBLcYkpXgeIi0OX4JvVcZPCxha39gO0_NBQYKGV12Cikwi5PTD6wXucF6qG1vkGi3Ta4iinP1Bu2TGr0wW2yuC_beiVW0_-XFo79wssGx5-Jc7DsZ6pgRhVPoznaFzPUih0x4V_uru9w6te0oYk539t_n60t6yaVOkXun2AHKnqW8vhDhY2MG3gJ_wbziz9R_DsuofH4zBfLgutCYy-7uVXhp4M8uzFB0UUx09b_F2kdhHKkc03oXtjj13HiFSw1lGlr8tZ_N8rHKG5hhAPJHxKN6DQMcH4EkbZBoz3-B9RjTOV2U6Nmx3AHUpUXc64Ata13GgsF_0gGuIRWVlEvbZ8HGrsU0pBbiOt_gbfVxyUPVNYa4TK-1LQTTc1NHakBRv7CHAY6hdA1n3adShI1dETNJXAVuSp1q5z172j8GB75LTUtqIF8izgd1DjhUwftvygM536sqJ72_gzNVAAAdwg4Y2Uoyj6N_MVhDV0X3EFdjKE9aLr8h8_lG3SB_6f1LBiTcLeI3vsuz5dP9BWe-jDPusKjPnkBYedgJRjMqxsYrbyF0qau8uEnD0kTrD39oiax6WbWYEoJshWlW8gGm7O1i5idB5-Kls-qs620pXq2jde0y4tThKYUzpwSBwWpsa_d8N119M3cPlCwCHnaFw4HfUU2JS27aw9bJRLc3z2Wgp-HU0B9aNWoI2XvLvKuGzeM7cdUfRldCSD4nEY7lb-LkIy-IsryRKDQKfSUSVLwAV2Yl-SHNV5cxn45ngNiE5LkfMNehnQfkZJL0VNk-b82rjzhpDW0DM47LXgLCwhl4VSypTzGnJGjQeE5WXSs4rKxkJ4D1VT0u_3s46E7Q3xQZt1FuKVQopt6H6sx2TIyfOnbBVa6wijNUgP2GEpCG-DwmKK3hML1TCnING5e9rGydc4PF1SjOwpAOBvC8L3n02IZELctxpsLwn9NJirr3j5krBvBVOlynu5_jNRqAgEQQPCuLshsGON8EqWMl7jJLTxZKGKSPz3KRX0y6H8UyRAcNqVU9&searchType=oneWay&searchBags=0.0",
        "segments": [
          {
            "direction": "outbound",
            "airline": "FR",
            "flight_number": "FR2738",
            "operating_carrier": "MW",
            "airport_from": "STN",
            "airport_to": "BGY",
            "city_from": "London",
            "city_to": "Milan",
            "departure": "2026-12-31T17:25:00+00:00",
            "arrival": "2026-12-31T20:20:00+01:00",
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
    "fetched_at": "2026-12-03T11:49:05.775Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

## More

- [FlightList API page](https://maviapi.com/apis/flightlist?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist): live examples and the changelog.
- [OpenAPI document](https://api.maviapi.com/v1/apis/flightlist/openapi.json) and [Postman collection](https://api.maviapi.com/v1/apis/flightlist/postman.json).
- [maviapi MCP server](https://maviapi.com/docs#mcp): the same API as tools for Claude, Cursor and other AI agents.
- [All maviapi APIs](https://maviapi.com/apis?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist). Need a website that is not there? [Ask for it](https://maviapi.com/?utm_source=github&utm_medium=readme&utm_campaign=sdk-flightlist) and get an API for it.

Other unofficial SDKs: [Airbnb](https://github.com/maviapi-sdks/airbnb-unofficial-sdk) · [Booking.com](https://github.com/maviapi-sdks/booking-unofficial-sdk) · [Brave Search](https://github.com/maviapi-sdks/search-brave-unofficial-sdk) · [GetYourGuide](https://github.com/maviapi-sdks/getyourguide-unofficial-sdk) · [Google Search](https://github.com/maviapi-sdks/google-search-unofficial-sdk) · [Kiwi.com](https://github.com/maviapi-sdks/kiwi-unofficial-sdk) · [Madrid Cultural Agenda](https://github.com/maviapi-sdks/madrid-cultural-agenda-unofficial-sdk) · [MarineTraffic](https://github.com/maviapi-sdks/marinetraffic-unofficial-sdk) · [Speedtest](https://github.com/maviapi-sdks/speedtest-unofficial-sdk) · [Trainline](https://github.com/maviapi-sdks/trainline-unofficial-sdk) · [Trendyol](https://github.com/maviapi-sdks/trendyol-unofficial-sdk) · [Tripadvisor](https://github.com/maviapi-sdks/tripadvisor-unofficial-sdk) · [Yemeksepeti](https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk) · [YouTube](https://github.com/maviapi-sdks/youtube-unofficial-sdk)

## License

MIT. See [LICENSE](LICENSE).
