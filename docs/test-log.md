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

## Phase 4: frontend (2026-12-26, Windows 11, Node 24.16.0)

| Suite | Result |
|---|---|
| `npm test` in `client/` | 37 of 37 passed in 4 files |
| `npm test` in `server/` (rerun) | 67 of 67 passed |
| `npm run build` in `client/` | Succeeded |

An earlier version of the client suite (36 tests) also passed with the time zone set to
Asia/Kolkata and to America/Los_Angeles.

Checked in a real browser, using the running API and a temporary MongoDB:

| Workflow | Result |
|---|---|
| Create, view, edit with an interview, change status, delete | Worked |
| Search, status filter, interview sort, clear filters | Correct results |
| Delete dialog | Escape closes it and focus returns to the button |
| Dashboard | Counts and lists matched the data |
| 375 px wide screen | No sideways scrolling on the applications page |
| Database stopped, then API stopped | Clear message with a "Try again" button |

Defects found and fixed:

| Defect | Found by | Fix |
|---|---|---|
| "Company name is required" stayed after the field was filled in | Browser check | Clear a field's error when it is edited; regression test added |
| "Clear filters" also reset the sort order | Browser check | Keep the sort order; test extended |

Not yet tested: MongoDB Atlas, Postman, and browsers not based on Chromium.

## Phase 5: testing and debugging (2026-12-26, Windows 11, Node 24.16.0)

| Suite | Result |
|---|---|
| `npm test` in `server/` | 70 of 70 passed |
| `npm test` in `client/` | 41 of 41 passed |

### Fresh startup

Cloned commit `bcd3c79` into an empty folder, ran `npm ci`, both test suites and the client
build, then started both apps using the steps in `.env.example`. Everything worked. The test
MongoDB binary was reused from an existing copy, so its 882 MB first-time download was not
part of this check.

### Defects found and fixed

| Defect | Cause | Fix |
|---|---|---|
| Filter changes were lost when made in quick succession | React Router updates the URL in the background, so each change was built on an old URL | Build each change on the latest filters, kept in a ref |
| A search containing a null character returned 500 | MongoDB rejects such regular expressions | Return 400 with a message |
| `http:example.com` was accepted as a job URL | `URL.canParse` allows it, but browsers treat it as a relative link | Require `http://` or `https://` on both client and server |
| Application year 0026 was accepted | Typing "26" in a date input sends 0026 | Require 2000 or later on both client and server |

Each fix has a regression test and was rechecked in the running app, except that the
client's own URL and year checks were covered by tests only.

### Edge cases that already worked

- A simultaneous edit and status change, a double delete and a double-clicked submit button.
- Unicode names and search, 100-character names on a 375 px screen, and HTML in notes.
- Port already in use, and four kinds of invalid connection string. None exposed the password.
- MongoDB restarting: the server reconnected in about 6 seconds without a restart.

### Speed

Search time in the production build, including the 300 ms typing delay:

| Records shown before searching | Time |
|---|---|
| 111 | 0.4 s |
| 1,001 | 1.6 s |

The list draws every record, so very long lists are slow. Pagination would fix this.

Not yet tested: MongoDB Atlas, Postman, and browsers not based on Chromium.

## Phase 6: documentation checks (2026-12-26, Windows 11, Node 24.16.0)

| Check | Result |
|---|---|
| README API example, error example, endpoints and most status codes, against the running app | All matched |
| README links and images | All exist |
| Fresh clone of `3225442`, following the README's install and test steps with no cached MongoDB | Client 41 of 41 passed, server 70 of 70 passed |
| First server test run, including the MongoDB download | 5 minutes |
| Later server test runs | 13 seconds |

### Defect found and fixed

**Server tests failed when run from the project root.** The MongoDB test library chose its download
folder from the directory npm was started in. With `npm --prefix server test` it could not find the
existing copy, so it started an 882 MB download inside a test and timed out. The Phase 5 fresh-clone
check missed this because it was pointed at an existing copy.

The fix uses a fixed folder, `server/.cache`, and downloads in a setup step with no time limit.
Installing the server no longer downloads MongoDB at all.

## Phase 7: final review (2026-12-26, Windows 11, Node 24.16.0)

| Check | Result |
|---|---|
| `npm test` in `server/` | 70 of 70 passed |
| `npm test` in `client/` | 42 of 42 passed |
| `npm audit` in both apps | No known vulnerabilities |
| Search of the Git history for credentials and `.env` files | None found |

### Defects found and fixed

| Defect | Cause | Fix |
|---|---|---|
| An interview with a date but no time was dropped without warning | Browsers report a half-filled date field as empty | Check the field itself and ask for both parts. Regression test added, and rechecked in a browser |
| Other devices on the same network could read and change the data | Express listens on every network address by default, and there is no login | Listen only on `127.0.0.1` unless `HOST` is set. Checked against the running server, not by an automated test |

Not yet tested: MongoDB Atlas, Postman, and browsers not based on Chromium.

## Firefox check (2026-12-27, Windows 11, Node 24.16.0)

An automated script ran the app in Firefox 154 with a temporary MongoDB. Required fields, adding,
editing, changing status, searching, the dashboard, deleting and the "not found" page all worked,
with no console errors.

| Defect | Cause | Fix |
|---|---|---|
| A partly filled interview was still dropped without warning in Firefox | Unlike Chromium, Firefox 154 does not report a partly filled date and time field | Use separate date and time fields and ask for whichever is missing. Tests added; one was run against the old code and failed as expected |
| Server tests failed to start on a very slow computer | The MongoDB test library allows 10 seconds to start | Allow 50 seconds |

After both fixes, 70 of 70 server tests and 45 of 45 client tests passed and the client built.

Firefox then updated itself to version 162, and the same workflows were repeated there. All passed,
including being asked for a missing interview time, then adding it and saving. Version 162 does report
a partly filled combined field, so the original defect affects older versions.

Not yet tested: MongoDB Atlas, Postman and Safari.

## Code0 review follow-up (2026-12-27)

| Defect | Found by | Fix |
|---|---|---|
| A partly typed application date was reported as "Application date is required" | Code0's review of the form | Ask for the full date, as the interview date already did. The test failed before the change |

46 of 46 client tests passed and the client built. The server was not changed.
