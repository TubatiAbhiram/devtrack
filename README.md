# DevTrack

A personal application tracker for internships and jobs, built with MongoDB, Express, React and
Node.js.

![DevTrack dashboard](screenshots/dashboard.png)

## The problem

Students and job seekers often apply to many companies at once. Details end up spread across
emails, bookmarks and spreadsheets, so it is easy to miss an interview or lose track of where an
application stands. DevTrack keeps each application, its status and its interview date in one place.

## Features

- **Dashboard:** total applications, counts by status, the next five interviews and the five most
  recent applications.
- **Applications:** add, view, edit and delete, with a confirmation before deleting.
- **Quick status change:** Applied, Assessment, Interview, Selected, Rejected or Withdrawn.
- **Search, filter and sort:** search by company or role, filter by status, and sort by application
  date or upcoming interview. Filters are kept in the URL, so they survive a refresh.
- **Clear feedback:** loading, empty and error states, and form messages beside each field.
- **Responsive layout:** works on phones and desktops.

## Technologies

| Area | Used |
|---|---|
| Frontend | React 19, React Router 8, Vite 8, plain CSS |
| Backend | Node.js, Express 5, Mongoose 9 |
| Database | MongoDB (Atlas or local) |
| Testing | Vitest, Supertest, React Testing Library, mongodb-memory-server-core |

## Architecture

```
React page → hook → services → HTTP → Express route → controller → Mongoose model → MongoDB
                                             any error → central error handler
```

- **Validation runs twice.** The form gives quick feedback, but the rules in the Mongoose model
  decide what is saved.
- **Updates load, change and save the document.** `findByIdAndUpdate` would skip some validation.
- **All errors go through one handler.** Clients get a safe message. Details of server errors are
  only written to the server log.
- **`app.js` is separate from `server.js`.** Tests can load the app without opening a port.
- **Two kinds of date.** Application dates are calendar days (`2026-12-26`). Interviews are exact
  times, shown in the user's own time zone.

## Folder structure

```
devtrack/
├── client/
│   └── src/
│       ├── components/   Reusable UI, such as the form, filters and delete dialog
│       ├── pages/        One component per route
│       ├── hooks/        useFetch: loading, errors and cancelled requests
│       ├── services/     All calls to the API
│       ├── utils/        Dates, options and form validation
│       └── tests/
├── server/
│   ├── config/           Environment variables and database connection
│   ├── controllers/      Request handling
│   ├── middleware/       ID check, database check and error handler
│   ├── models/           Application schema and validation
│   ├── routes/
│   ├── utils/            Query building, date parsing and error class
│   ├── tests/
│   ├── app.js            Express app
│   └── server.js         Connects to MongoDB, then starts the app
├── docs/                 Test log and AI activity log
└── screenshots/
```

## Installation

You need:

- **Node.js** 22.22 or later in the 22.x line, or 24.x. Developed and tested on 24.16.
- **A MongoDB database.** Either a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster or a
  local MongoDB server.

Clone the repository and install the packages:

```sh
git clone https://github.com/TubatiAbhiram/devtrack.git
cd devtrack
npm --prefix server ci
npm --prefix client ci
```

## Configuration

Copy `server/.env.example` to `server/.env` and fill in `MONGODB_URI`:

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `MONGODB_URI` | Yes | | MongoDB connection string |
| `PORT` | No | `5000` | API port |
| `HOST` | No | `127.0.0.1` | Network address to listen on. The default only accepts connections from your own computer |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | The only address allowed to call the API from a browser |

For Atlas, also create a database user and add your IP address to the project's access list. If the
password contains characters such as `@` or `/`, URL-encode them.

The client needs no configuration unless the API runs at a different address. In that case, copy
`client/.env.example` to `client/.env` and change `VITE_API_URL`.

Git ignores `.env` files. Never commit one.

## Running the app

Use two terminals, both in the `devtrack` folder.

```sh
npm --prefix server run dev
```

Wait for `MongoDB connected`, then in the second terminal:

```sh
npm --prefix client run dev
```

Open <http://localhost:5173>.

| Problem | Likely cause |
|---|---|
| `MONGODB_URI is not set` | `server/.env` is missing or empty |
| `Could not connect to MongoDB` | Wrong connection string, or your IP address is not allowed in Atlas |
| `address already in use` | Another program is using port 5000. If you change `PORT`, change `VITE_API_URL` too |
| "Cannot reach the server" in the browser | The API is not running, or `CLIENT_ORIGIN` does not match the client's address |

## API

Base URL: `http://localhost:5000/api`

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | `/applications` | List applications | 200 |
| GET | `/applications/:id` | Get one application | 200 |
| POST | `/applications` | Create an application | 201 |
| PUT | `/applications/:id` | Replace an application. Optional fields left out are cleared | 200 |
| PATCH | `/applications/:id/status` | Change only the status | 200 |
| DELETE | `/applications/:id` | Delete an application | 204 |
| GET | `/dashboard/stats` | Dashboard figures | 200 |
| GET | `/health` | Database connection state | 200, or 503 if disconnected |

**Query parameters for the list**

| Name | Values |
|---|---|
| `search` | Text to find in the company or role, up to 100 characters |
| `status` | One of the six statuses |
| `sort` | `newest` (default), `oldest` or `interview` (soonest upcoming first, then the rest) |

**Application fields**

| Field | Rules |
|---|---|
| `companyName`, `jobRole` | Required, up to 100 characters |
| `applicationDate` | Required, `YYYY-MM-DD`, from 2000 onwards and not in the future |
| `status` | `Applied`, `Assessment`, `Interview`, `Selected`, `Rejected` or `Withdrawn`. Defaults to `Applied` when creating, and is required for PUT |
| `interviewDate` | Optional, ISO time with a zone such as `2027-01-05T10:30:00+05:30`, not before the application date |
| `jobUrl` | Optional, starting with `http://` or `https://`, up to 2000 characters |
| `description`, `notes` | Optional, up to 2000 characters each |

**Example**

```http
POST /api/applications
Content-Type: application/json

{
  "companyName": "Northwind Labs",
  "jobRole": "Software Developer Intern",
  "applicationDate": "2026-12-17"
}
```

Successful responses put the result in `data`. Errors look like this:

```json
{
  "error": {
    "message": "Please correct the highlighted fields",
    "fields": { "companyName": "Company name is required" }
  }
}
```

| Status | Meaning |
|---|---|
| 400 | Invalid fields, query parameters, ID or JSON |
| 404 | Application or route not found |
| 413 | Request body is over 50 KB |
| 500 | Unexpected server error |
| 503 | Database unavailable |

## Screenshots

These use sample data.

**Applications, sorted by upcoming interview**

![Applications list](screenshots/applications.png)

**Application details**

![Application details](screenshots/application-details.png)

**Edit form**

![Edit form](screenshots/edit-application.png)

**Phone layout**

<img src="screenshots/mobile-dashboard.png" alt="Dashboard on a phone" width="300">

## Testing

```sh
npm --prefix server test
npm --prefix client test
```

The tests need no configuration. Server tests use a temporary MongoDB and never touch your data.

**The first server test run downloads MongoDB** (about 880 MB on Windows) into `server/.cache`, so it
can take several minutes. Later runs take seconds. Running the app does not need this download.

Results on 27 December 2026 (Windows 11, Node.js 24.16.0):

| Suite | Result | Covers |
|---|---|---|
| Server | 70 of 70 passed | Every endpoint, validation, search, sorting, dashboard figures, invalid and missing IDs, database failures |
| Client | 46 of 46 passed | API client, form behaviour, filters, status changes, deleting, loading, empty and error states |

Claude Code also ran the main workflows in a real browser, simulated a database outage and tested a
fresh clone. The [test log](docs/test-log.md) has the details, including the defects found and how they
were fixed.

The main workflows were also checked in Firefox 162.

**Not tested:** MongoDB Atlas, Postman and Safari.

## Known limitations

- **No user accounts.** Anyone who can reach the API can read and change the data. It therefore only
  accepts connections from your own computer by default.
- **No pagination.** The list shows every match. Searching took 0.4 seconds with 111 records on
  screen and 1.6 seconds with 1,001.
- **One interview per application.** Later rounds have to go in the notes.
- **Last save wins.** If the same application is edited in two tabs, the second save replaces the
  first.
- **The status list is defined twice,** once in the client and once in the server.
- **Dates allow for time zones.** The API may accept an application date one day ahead, because it
  can already be tomorrow elsewhere.
- **Clock changes.** An interview time that is skipped when the clocks go forward, such as 02:30, is
  saved an hour later.

## AI-assisted development

Two different tools have separate roles in this project. The
[AI activity log](docs/ai-activity-log.md) records them separately.

### Claude Code

Claude Code was the coding assistant. It proposed the architecture, which the developer reviewed and
approved before any code was written. It then generated the code, tests and documentation one phase
at a time, with the developer approving the start of each phase.

It also tested its own work, which exposed real mistakes. For example, quick filter changes were
being lost because each one was built on an out-of-date URL. The bug only appeared in a browser with
1,000 records. It was fixed and given a regression test.

### Code0

Code0 was used in VS Code to understand and review the finished code, with GitHub Copilot as its AI
provider. Claude Code drafted the questions and checked the answers. Code0 did not write any code.

| Activity | Result |
|---|---|
| Architecture overview | Described the layers correctly, with one slip about the API address setting |
| Tracing a status change | Traced every step correctly from the click to the database and back |
| Comparing date validation | Explained the time zone allowance, but made one wrong claim about an error message |
| Reviewing the form | Found that a partly typed application date gave a misleading message, which was then fixed. Also found the clock change limitation listed above. A third suggestion was declined |

## Future improvements

- User accounts, so that the app can be hosted safely.
- Pagination for long lists.
- Several interview rounds per application.
- Export to CSV.
- Interview reminders.
