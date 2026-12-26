# Test log

Only checks that were actually run are recorded here.

## Phase 2: setup (2026-12-26, Windows 11, Node 24.16.0)

| Check | Method | Result |
|---|---|---|
| Health endpoint and missing-URI error | `npm test` in `server/` | 3 of 3 passed |
| Home route renders | `npm test` in `client/` | 1 of 1 passed |
| Client production build | `npm run build` | Succeeded |
| Client dev server | Opened in a browser | Rendered, no console errors |
| Server starts and connects | `server.js` with a temporary MongoDB | Health returned 200, with the CORS header for the client origin |
| Database lost while running | Stopped the temporary MongoDB | Health returned 503 and the server stayed up |
| Database unreachable at startup | Invalid address | Clear error, exit code 1 |
| `MONGODB_URI` missing at startup | No `.env` file | Clear error, exit code 1 |

Not yet tested: a connection to MongoDB Atlas.

## Phase 3: backend (2026-12-26, Windows 11, Node 24.16.0)

`npm test` in `server/`: **67 of 67 passed** in 4 files, against a temporary MongoDB.

| Area | Covered |
|---|---|
| Create, read, update, delete | Stored data, defaults, unknown fields ignored, PUT and status-only PATCH |
| Validation | Missing fields, length limits, status, impossible and future dates, interview before application, unsafe URLs |
| Search, filter and sort | Case, regex characters, combined filters, all three sort orders, invalid parameters |
| Dashboard | Empty database, counts, five most recent, next five interviews |
| IDs | Invalid (400) and missing (404) for every `/:id` route |
| Errors | Malformed JSON, oversized body, unknown route, database offline, connection lost mid-query, hidden error details |

Other checks:

| Check | Method | Result |
|---|---|---|
| Full request flow | HTTP calls to the running `server.js` with a temporary MongoDB | Expected status codes throughout |
| CORS preflight for PUT | `OPTIONS` request from the client origin | 204, with PUT, PATCH and DELETE allowed |
| Real database outage | Stopped MongoDB while the server was running | 503 in 12 ms |
| Tests can fail | Disabled three rules, one at a time | Each was caught, then restored |

Not yet tested: MongoDB Atlas, and manual requests in Postman.
