# High level steps for project

This document contains a detailed implementation plan broken into discrete parts (Part 1 → Part 6). Each part includes a concise goal, a checklist of substeps for the agent to perform, tests to validate the work, and explicit success criteria. The agent will mark checklist items as it completes them and will request user approval where noted.

---

## Part 1: Plan (this document)

Goal: Expand and approve the project plan.

Checklist:
- [x] Review then expand this `docs/PLAN.md` by adding a Checklist to each Part (done by agent).
- [x] Share this file with the user and get explicit approval to proceed.

Tests:
- Visual review by user confirming the plan aligns with expectations.

Success criteria:
- User explicitly approves the plan (a short confirmation message).

---

## Part 2: Project Setup and Authentication

Goal: Bootstrap the Express.js project inside Docker. Authenticate with the TripServices Stays API, receive a token, and cache it in-process for up to 24 hours so subsequent test requests reuse it without re-authenticating.

Notes:
- Auth uses OAuth2 password grant. Credentials and base URL are in `.env`.
- Token is stored in memory on the Express app. On container restart a fresh token is fetched.
- `XAUTH_TRAVELPORT_ACCESSGROUP_1G` is a required request header on all Stays API calls (value from `.env`).

Checklist:
- [x] Initialise `package.json` with `npm init`
- [x] Install runtime dependencies: `express`, `axios`, `dotenv`
- [x] Install dev/test dependencies: `jest`, `supertest`
- [x] Create `src/app.js` — minimal Express app (no routes yet)
- [x] Create `src/auth.js` — fetches token via OAuth2 password grant, caches with expiry timestamp, exports `getToken()`
- [x] Create `src/api.js` — thin Axios wrapper that calls `getToken()` and attaches `Authorization` and `XAUTH-Travelport-Accessgroup` headers to every request
- [x] Create `Dockerfile` (Node LTS, copies source, runs `npm install`, exposes port)
- [x] Create `docker-compose.yml` (mounts `.env`, maps port)
- [x] Create `scripts/start.sh` and `scripts/stop.sh`
- [x] Create `tests/auth.test.js` — verifies token is returned and cached

Tests:
- Run container locally; confirm token is received on startup.
- Run tests a second time; confirm no second auth request is made (cache hit).

Success criteria:
- Container starts, token is retrieved and stored; subsequent calls reuse the cached token for up to 24 hours.

---

## Part 3: Search and Details Endpoints

Goal: Implement and test all Hotel Search and Hotel Details endpoints.

Workflow context:
- Search returns `PropertyInfo` objects including property IDs used by downstream calls.
- Pagination requires a next-page token returned in the initial search response.
- A shared `tests/state.json` file carries identifiers (propertyId, offerId, reservationId) between test suites.

Endpoints (v11 base URL: `https://api.pp.travelport.net/11`):
- Search by location (POST)
- Search by property ID (POST)
- Hotel details (GET, requires propertyId from search)
- Search pagination (POST, requires next-page token from search response)

Checklist:
- [ ] Create `src/routes/search.js` with route handlers for all four operations
- [ ] Mount routes in `src/app.js`
- [ ] Create `tests/search.test.js`:
  - Test: search by location returns results; persist a `propertyId` to `state.json`
  - Test: search by property ID returns results
  - Test: hotel details returns property description/images
  - Test: pagination returns a second page of results; persist `nextPageToken` to `state.json`

Tests (see checklist above).

Success criteria:
- All four test cases pass; `state.json` contains at least one `propertyId`.

---

## Part 4: Availability Endpoints

Goal: Implement and test all Hotel Availability endpoints.

Workflow context:
- Availability requires a `propertyId` from Part 3 plus check-in/out dates and guest count.
- Response contains `offerId` values needed for Parts 5 and 6.

Endpoints (v11):
- Hotel availability (POST, requires propertyId)
- Availability pagination (POST, requires pagination token from availability response)

Checklist:
- [ ] Create `src/routes/availability.js` with route handlers for both operations
- [ ] Mount routes in `src/app.js`
- [ ] Create `tests/availability.test.js`:
  - Test: availability returns room/rate options (uses `propertyId` from `state.json`)
  - Test: pagination returns additional availability results
- [ ] Persist `offerId` to `state.json` for Parts 5 and 6

Tests (see checklist above).

Success criteria:
- Both test cases pass; `state.json` contains at least one `offerId`.

---

## Part 5: Rules Endpoints

Goal: Implement and test all Hotel Rules endpoints.

Workflow context:
- Rules require an `offerId` from the Availability response (Part 4).
- Reference payload: sends only the `offerId`.
- Full payload: sends the complete offer object inline.

Endpoints (v11):
- Hotel rules — reference payload (POST)
- Hotel rules — full payload (POST)

Checklist:
- [ ] Create `src/routes/rules.js` with route handlers for both variants
- [ ] Mount routes in `src/app.js`
- [ ] Create `tests/rules.test.js`:
  - Test: rules returned for reference payload (uses `offerId` from `state.json`)
  - Test: rules returned for full payload

Tests (see checklist above).

Success criteria:
- Both test cases pass; cancellation policy and booking terms are present in responses.

---

## Part 6: Reservations Endpoints

Goal: Implement and test all Reservation endpoints: create, retrieve, modify, cancel, and passive reservations.

Workflow context:
- All create calls require traveler details and the form of payment (credit card from `.env`).
- Reference payloads send only the `offerId`; full payloads send the complete offer object.
- Create response includes a `reservationId` used by retrieve, modify, and cancel.
- Passive reservations do not consume live inventory but follow the same payload shape.
- Cancel all created reservations at end of the test run to avoid open live bookings.

Endpoints (v11):
- Create reservation — full payload (POST)
- Create reservation — reference payload (POST)
- Create group reservation — full payload (POST)
- Create group reservation — reference payload (POST)
- Retrieve reservation (GET, requires reservationId)
- Modify reservation (PUT, requires reservationId)
- Cancel reservation (DELETE, requires reservationId)
- Create passive reservation (POST)
- Add passive reservation to a booking (POST)
- Modify passive reservation (PUT)

Checklist:
- [ ] Create `src/routes/reservations.js` with route handlers for all ten operations
- [ ] Mount routes in `src/app.js`
- [ ] Create `tests/reservations.test.js`:
  - Test: create reservation with full payload; persist `reservationId` to `state.json`
  - Test: create reservation with reference payload
  - Test: create group reservation with full payload
  - Test: create group reservation with reference payload
  - Test: retrieve reservation
  - Test: modify reservation
  - Test: cancel reservation
  - Test: create passive reservation
  - Test: add passive reservation to a booking
  - Test: modify passive reservation
- [ ] Ensure all created reservations are cancelled at end of test run

Tests (see checklist above).

Success criteria:
- All ten test cases pass; no uncancelled live reservations remain after the test run.

---

## Approval

Before any changes beyond planning and documentation are made, the agent will wait for explicit user approval. To proceed with Part 2, reply with one of:

- `approve plan` — to proceed with Part 2.
- `request changes: <short notes>` — to request specific edits to this plan.

Once approved the agent will execute tasks in small steps, updating the plan checklist as items are completed and producing short progress updates.
