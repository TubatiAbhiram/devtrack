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
