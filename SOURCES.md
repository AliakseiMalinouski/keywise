# Data sources

## CheapShark

- Site: [cheapshark.com](https://www.cheapshark.com/)
- Docs: [apidocs.cheapshark.com](https://apidocs.cheapshark.com/)
- Auth: none
- Region: USD / US storefronts only; `region` is ignored
- Used for: title search, official-store deals, Steam App ID for GG.deals
- Offer cap: up to 24 cheapest deals per source (see `OFFERS_PER_SOURCE_LIMIT`)

## GG.deals

- Site: [gg.deals](https://gg.deals/)
- Docs: [gg.deals/api](https://gg.deals/api/)
- Auth: `GGDEALS_API_KEY` ([hobby API](https://gg.deals/api/), attribution required)
- Region: query `region` (default `pl`), via Prices API
- Used for: lowest official-store price and lowest keyshop price for a Steam App ID

GG.deals does not search by title. Keywise resolves the Steam App ID through CheapShark first.

## IsThereAnyDeal

- Site: [isthereanydeal.com](https://isthereanydeal.com/)
- Docs: [docs.isthereanydeal.com](https://docs.isthereanydeal.com/)
- Auth: `IS_THERE_ANY_DEAL_API_KEY` ([register an app](https://isthereanydeal.com/apps/))
- Region: query `region` mapped to an ISO country (`pl` → `PL`, `eu` → `DE`)
- Used for: title search and per-shop prices (`/games/search/v1`, `/games/prices/v3`)
- Offer cap: up to 24 cheapest deals per source (see `OFFERS_PER_SOURCE_LIMIT`)

OAuth client id is not used. Price endpoints need only the API key.

## NEXARDA

- Site: [nexarda.com](https://www.nexarda.com/)
- Docs: [NEXARDA API v3 wiki](https://github.com/NEXARDA/NEXARDA/wiki)
- Auth: none (public endpoints, no key)
- Region: prices come in `EUR`, `USD` or `GBP`; the region currency is used when it is one of them, otherwise `EUR`
- Used for: per-store PC prices (`/find?steam=`, `/prices`); console offers, unavailable and out-of-stock entries are dropped
- Keyshop: every store without `store.official: true` is `isKeyshop: true`
- Offer cap: up to 24 cheapest deals per source (see `OFFERS_PER_SOURCE_LIMIT`)

NEXARDA does not look games up by title here. Keywise resolves the Steam App ID through CheapShark first, then maps it to a NEXARDA id. A game without a Steam App ID gets no NEXARDA block. Offer links are NEXARDA redirects.

## Steam

- Site: [steampowered.com](https://store.steampowered.com/)
- Docs: [partner.steamgames.com/doc/webapi](https://partner.steamgames.com/doc/webapi)
- Auth: `STEAM_API_KEY` for `ISteamUser/ResolveVanityURL` when set
- Used for: optional `/search?steam=` wishlist lookup; Steam review summary and recent reviews in `rating`

A SteamID64 or `/profiles/{steamid}` URL is used as-is. A `/id/{name}` URL is resolved with the API key, or from the public Steam profile page if the key is missing. The wishlist itself comes from `IWishlistService/GetWishlist`, which does not need a key. The list is public-wishlist only; a private wishlist comes back empty. Titles are filled from `IStoreBrowseService/GetItems` when Steam returns them. The searched game is matched to a Steam App ID through CheapShark and marked `selected: true` when it is on the list.

For every `/search` request, Keywise resolves the game through the public store search API (`/api/storesearch/`), then loads review summary and the latest reviews through `IUserReviewsService/GetAppReviews`. The optional `reviewLang` query parameter is passed to `GetAppReviews` as the `languages` array (default `all`). The optional top-level `image` comes from the store search `tiny_image` when present, otherwise from the Steam CDN header URL for the matched `appid`. `best.image`, when present, is the CDN library hero for that same `appid` (`library_hero.jpg`). `STEAM_API_KEY` is optional but raises the rate limit when set.
