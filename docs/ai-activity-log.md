# AI activity log

Code0 and Claude Code are different tools and are recorded separately.

## Code0 activities

The developer ran these in the Code0 chat in VS Code on 27 December 2026, with GitHub Copilot as its AI
provider. Claude Code drafted the questions, checked the answers against the code and wrote up this
record. The responses below are summaries. Code0 was told not to change any files, and it changed none.

### Activity 1: Architecture overview

- **Development context:** The app was complete and under final review.
- **Question given to Code0:** Give an overview of the architecture: the main folders, what each layer does, and how the client, API and database connect.
- **Code0's response:** Described each folder and the path of a request: page, hook, service, HTTP, route, middleware and controller, Mongoose model, MongoDB. Noted that the server connects to MongoDB before it starts the API.
- **What I independently verified:** I opened `/api/health` in the running app. It returned `{"data":{"database":"connected"}}`, so the API was connected to the database.
- **Checked by Claude Code:** Accurate, with one slip. It said the client calls `VITE_API_URL` by default, but that setting is an optional override and the default is `http://localhost:5000/api`.
- **Implementation decision:** No change needed.
- **Final outcome:** Confirmed that the structure can be understood from the code and README.

### Activity 2: Tracing a status change

- **Development context:** Status changes pass through every layer, so they are a good test of how the parts fit together.
- **Question given to Code0:** Trace a status change from the click in React to the MongoDB update and back, including what happens if it fails.
- **Code0's response:** Listed each file and function in order. Pointed out that the controller loads and saves the record rather than using `findByIdAndUpdate`, so that validation runs, and that the list reloads afterwards to respect the current filter and sort order.
- **What I independently verified:** I changed an application's status in the running app and refreshed the page. The new status had been saved.
- **Checked by Claude Code:** Accurate. It left out one failure: an application deleted in the meantime returns 404.
- **Implementation decision:** No change needed.
- **Final outcome:** Confirmed that the error handling works as designed.

### Activity 3: Comparing date validation

- **Development context:** Date handling had produced several defects during testing.
- **Question given to Code0:** Explain how dates are validated on the client and the server, the differences, and any invalid input that could still get through.
- **Code0's response:** Explained the server's strict formats and its 14-hour time zone allowance, and that the API can therefore accept tomorrow's date when the form would not.
- **What I independently verified:** I submitted the form with tomorrow's date. It was refused with "Application date cannot be in the future".
- **Checked by Claude Code:** The main points are right, and the allowance was already listed in the README. One claim was wrong: it said a partly typed application date gets the message "Enter the full date". It did not, as Code0 itself reported in Activity 4. Impossible times and time zones were also tested and are rejected.
- **Implementation decision:** Keep the time zone allowance. Without it, users ahead of the server's time zone could not enter today's date.
- **Final outcome:** No change, but it led to the review in Activity 4.

### Activity 4: Reviewing the form

- **Development context:** The interview field had just been split into a date and a time.
- **Question given to Code0:** Review `ApplicationForm.jsx` and `applicationForm.js` and give up to three improvements or possible bugs.
- **Code0's response:** (1) A partly typed application date is reported as missing instead of incomplete. (2) The client does not reject impossible dates such as 2026-02-31. (3) An interview time skipped by a daylight saving change is silently moved.
- **What I independently verified:** After the fix, I submitted the form with only the day of the application date filled in. It showed "Enter the full date".
- **Checked by Claude Code:** (1) Correct. (2) True of the function alone, but the date field cannot produce such a value and the server rejects it. (3) Correct: 02:30 on 14 March 2027 in New York becomes 03:30.
- **Implementation decision:** (1) Fix. (2) Decline, because it would repeat a check the server already makes. (3) Record as a known limitation, because it affects one hour a year in some countries.
- **Final outcome:** Claude Code fixed (1) with a test that failed before the change, and added (3) to the README.

## Claude Code contributions

| Phase | Contribution |
|---|---|
| 1. Planning | Proposed the architecture, schema, API and dependencies. Approved by the developer. |
| 2. Setup | Generated the server and client scaffolding, configuration and first smoke tests. |
| 3. Backend | Generated the model, routes, controllers, validation, error handling and API tests. |
| 4. Frontend | Generated the API layer, pages, components, styles and tests. Found and fixed two defects during browser checks. |
| 5. Testing and debugging | Tested a fresh clone, probed edge cases, and fixed four defects with regression tests. |
| 6. Documentation | Wrote the README and took the screenshots. Found and fixed a test setup defect while checking the README. |
| 7. Final review | Reviewed the project against the assessment criteria. Found and fixed two defects. |
| After the review | Checked the app in Firefox. Fixed an interview being dropped there, and server tests failing on a slow computer. |
| Code0 follow-up | Checked Code0's four answers against the code. Fixed the partly typed application date that Code0 found. |
