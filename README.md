# Keywise

HTTP API behind **[Keywise](https://www.keywise.online/)**, a free web app for comparing PC game key prices in one search. It compares digital PC game key prices across CheapShark, GG.deals, IsThereAnyDeal and NEXARDA, and attaches Steam data for the matched title: reviews, system requirements, artwork and the wishlist.

**Live app:** [www.keywise.online](https://www.keywise.online/) · **Frontend:** [keywise_frontend](https://github.com/AliakseiMalinouski/keywise_frontend)

## What Keywise does

The same PC game can cost very different amounts depending on the store, the region and the week. Deal sites each cover part of the market, so finding the real lowest price usually means opening several tabs and comparing currencies by hand.

Keywise does that legwork in one request. The API asks several deal aggregators for prices in the buyer's region, merges the offers, and picks the cheapest one. Next to the price it returns what matters before buying: Steam reviews, system requirements and whether the game is already on the buyer's wishlist.

Keywise is built mainly for players in higher-priced regions: the US, the EU, Canada and other markets where full-price PC games are expensive and a good deal saves the most. Keywise does not sell keys. Every offer links to the store or deal page where the purchase happens.

## How it works

```
GET /search?q=<game>&region=<code>&steam=<id-or-url>&reviewLang=<codes>
        │
        ▼
  CheapShark · GG.deals · IsThereAnyDeal · NEXARDA · Steam
        │
        ▼
  { result, best, rating, requirements, image?, wishlist? }
```

All sources are queried in parallel. A source that fails does not break the search: its block comes back empty and the rest of the response is still returned.

## Search

`q` is the game title and is required; without it the API returns `400`. `region` selects the storefront and defaults to `pl`. `steam` is optional: a SteamID64 or a `steamcommunity.com` profile URL. `reviewLang` is optional and filters Steam reviews in `rating.reviews`. It accepts one Steam language code (`english`, `russian`, `polish`, …), several comma-separated codes (`english,polish`), or `all`. Unknown codes are ignored. If none of the given codes are valid, reviews fall back to `all`.

The response is `{ result, best, rating, requirements, image? }`. When `steam` is set, it also includes `wishlist`.

`result` is one block per marketplace. A source that cannot be queried comes back with an empty `data` list; the rest of the search still returns. `best` is the cheapest offer among the returned blocks, priced in the region currency (`pl` → PLN), or `null` when every source is empty. Every offer, `best` included, has `isKeyshop`: `true` for keyshop and grey-market sellers. When Steam resolves the game, `best.image` is its library hero.

`rating` is the Steam review summary and recent reviews for the matched game, or `null` when Steam cannot resolve the title. `requirements` holds the minimum and recommended system requirements for PC, macOS and Linux when Steam provides them, or `null`. `image` is a Steam store capsule for that game. It is omitted when the game cannot be resolved. `wishlist` is the profile's public Steam wishlist. A private wishlist, an invalid `steam` value, or a profile Steam cannot resolve comes back as an empty list. The searched game is marked `selected: true` when it is on the list.

The same title, region, and review language reuse the last response for 5 minutes.

## Supported regions

`region` should match where the buyer purchases keys, so the comparison reflects real checkout prices. `best` prefers offers in the region currency.

| Code | Region | Currency |
| --- | --- | --- |
| `au` | Australia | AUD |
| `be` | Belgium | EUR |
| `br` | Brazil | BRL |
| `ca` | Canada | CAD |
| `ch` | Switzerland | CHF |
| `de` | Germany | EUR |
| `dk` | Denmark | DKK |
| `es` | Spain | EUR |
| `eu` | Europe (priced as Germany) | EUR |
| `fi` | Finland | EUR |
| `fr` | France | EUR |
| `gb` | United Kingdom | GBP |
| `ie` | Ireland | EUR |
| `it` | Italy | EUR |
| `nl` | Netherlands | EUR |
| `no` | Norway | NOK |
| `pl` | Poland (default) | PLN |
| `se` | Sweden | SEK |
| `us` | United States | USD |

Not every source supports every region:

- **CheapShark** lists US prices in USD only and ignores `region`.
- **GG.deals** and **IsThereAnyDeal** follow the requested storefront (`eu` is priced as Germany).
- **NEXARDA** prices come in EUR, USD or GBP. The region currency is used when it is one of them, otherwise EUR.

## Official stores and keyshops

Keywise returns offers from two kinds of sellers:

- **Official stores** sell keys supplied by publishers: Steam, GOG, Humble, Fanatical, Green Man Gaming and other authorized retailers.
- **Keyshops** are marketplaces where third-party sellers resell keys, such as Eneba, Kinguin or Gamivo. They are often cheaper, but the key comes from an individual seller, so the risk of a revoked key, a wrong region or a poor refund policy is higher.

Keyshop offers stay in the results, because for many players they are part of the real market price. Each offer is marked with `isKeyshop` so clients can tell the difference; the Keywise frontend shows a **Keyshop** badge when the best offer comes from one.

| Source | `isKeyshop` |
| --- | --- |
| CheapShark | always `false` |
| GG.deals | `true` for `GG.deals keyshops`, `false` for `GG.deals retail` |
| IsThereAnyDeal | always `false` |
| NEXARDA | `true` for every store NEXARDA does not mark as official |

## Access

The API is meant for the Keywise frontend only. Every request must carry an `Origin` from the allowlist; anything else gets `403`.

## Docs

- [SOURCES.md](SOURCES.md): every data source, its auth, region handling and limits.
- [ARCHITECTURE.md](ARCHITECTURE.md): modules, layers and the request flow.

## License

[MIT](LICENSE) © Aliaksei Malinouski
