# Architecture

Keywise API is a NestJS application with top-down dependencies: `main` is the top level, `app` sits under it, and `controllers`, `product` and `infrastructure` are its children. A level imports only from the levels below it, never from above. The rules are enforced by `yarn lint:deps` (dependency-cruiser, `.dependency-cruiser.cjs`).

## Levels

An arrow means "imports".

```mermaid
flowchart TD
  main["main — main.ts"] --> app["app — app.module.ts, setup-app.ts"]
  app --> controllers["controllers"]
  app --> product["product"]
  app --> infrastructure["infrastructure"]
  controllers --> product
  controllers --> infrastructure
```

| Level | Part | Role | May import |
| --- | --- | --- | --- |
| 1 | main: `src/main.ts` | Creates the app, calls `setupApp`, listens on `PORT` (default 3000) | app |
| 2 | app: `src/app.module.ts`, `src/setup-app.ts` | Puts the children together | controllers, product, infrastructure |
| 3 | `src/controllers` | HTTP layer: parses the request, runs the search, builds the response | product, infrastructure |
| 3 | `src/product` | Game data: marketplace and Steam clients, offer types, regions, price logic | — |
| 3 | `src/infrastructure` | HTTP security: allowed origins, headers, request guard | — |

The app level has two files:

- `app.module.ts` loads the environment through a global `ConfigModule` and registers the controller, `SearchService` and the API clients from `controllers` and `product`.
- `setup-app.ts` applies CORS and the CSRF guard from `infrastructure`. The e2e tests call it too.

Among the children, only `controllers` uses its siblings; `product` and `infrastructure` know nothing about each other or about `controllers`.

## Folders

### controllers

`search` is the only endpoint, `GET /search`:

- `SearchController` validates the query parameters and sets the `Cache-Control` and `Content-Security-Policy` headers.
- `SearchService` queries every source in parallel, picks the best offer and caches the response in memory for 5 minutes.

### product

- `marketplaces/clients` has one client per marketplace: CheapShark, GG.deals, IsThereAnyDeal, NEXARDA. Each implements `MarketplaceClient` from `marketplaces/types.ts`. The GG.deals and NEXARDA clients also depend on `CheapSharkClient`.
- `marketplaces/utils` has price parsing and best offer selection.
- `steam` has `SteamClient` (rating, reviews, requirements, images, wishlist) and the parsers for Steam-related query parameters.
- `shared` has the title matching that both `marketplaces` and `steam` use.

`marketplaces` and `steam` do not depend on each other. `SearchService` combines their data, and the response type is in `controllers/search/search.types.ts`.

The external APIs are described in [SOURCES.md](SOURCES.md).

### infrastructure

- `cors` holds the origin allowlist (`PRODUCTION_ORIGIN` plus `CORS_EXTRA_ORIGINS`) and the CORS options.
- `csrf` rejects requests whose `Origin` is not on the allowlist with `403`.
- `csp` holds the `Content-Security-Policy` value and takes the production origin from `cors`.

## Request flow

```mermaid
sequenceDiagram
  participant B as Browser
  participant I as CORS and CSRF guard
  participant C as SearchController
  participant S as SearchService
  participant P as Marketplace and Steam clients
  B->>I: GET /search?q=…
  I->>C: allowed Origin
  C->>S: parsed parameters
  S->>P: parallel requests
  P-->>S: offers, rating, requirements, images
  S-->>C: result with best offer
  C-->>B: JSON with cache and CSP headers
```

A failed source does not fail the search: the service logs a warning and returns the rest.

## Rules

- Imports go only downward: `main` → `app` → children. A child never imports `app` or `main`.
- `product` and `infrastructure` do not import each other or `controllers`.
- `marketplaces` and `steam` do not import each other; common code goes to `shared`, which imports neither.
- No circular dependencies.
- Clients read API keys through `ConfigService`.
- Import a folder through its `index.ts` when it has one. `marketplaces` has none at the top level, so `types.ts` and `regions.ts` are imported directly. Steam types come from `steam/steam.client.types.ts`.
- Unit tests live next to the code in `*.spec.ts`; e2e tests are in `src/__tests__`.

`yarn lint:deps` checks the import directions, circular dependencies and unresolved imports; the other rules are conventions. `yarn lint:knip` and `yarn lint:knip:prod` find unused files, exports and dependencies.
