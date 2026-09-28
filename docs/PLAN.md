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
- [x] Create `src/api.js` — thin Axios wrapper that calls `getToken()` and attaches `Authorization`, `XAUTH_TRAVELPORT_ACCESSGROUP`, and `Accept-Encoding` headers to every request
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
- [x] Create `src/routes/search.js` with route handlers for all four operations
- [x] Mount routes in `src/app.js`
- [x] Create `tests/search.test.js`:
  - [x] Test: search by location returns results; persist a `propertyId` to `state.json`
  - [x] Test: search by property ID returns results
  - [x] Test: hotel details returns property description/images
  - [x] Test: pagination returns a second page of results; persist `nextPageToken` to `state.json`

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
- [x] Create `src/routes/availability.js` with route handlers for both operations
- [x] Mount routes in `src/app.js`
- [x] Create `tests/availability.test.js`:
  - [x] Test: availability returns room/rate options (uses `propertyId` from `state.json`)
  - [x] Test: pagination returns additional availability results
- [x] Persist `offerId` to `state.json` for Parts 5 and 6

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
- [x] Create `src/routes/rules.js` with route handlers for both variants
- [x] Mount routes in `src/app.js`
- [x] Create `tests/rules.test.js`:
  - [x] Test: rules returned for reference payload (uses `offerId` from `state.json`)
  - [x] Test: rules returned for full payload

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
- Create reservation — reference payload (POST `/reservations/build`)
- Create reservation — full payload (POST `/reservations`)
- Retrieve reservation (GET `/reservations/:id`)
- Modify reservation (PUT `/reservations/:id`)
- Cancel reservation (PUT `/reservations/:id/canceloffer?supplierLocator=...`)
- Create passive reservation (POST `/reservations/passive`)
- Add passive reservation to a booking (PUT `/reservations/:id/passive`)
- Modify passive reservation (PUT `/reservations/:id/passiveupdate`)

Note: Group reservation endpoints listed in the original plan do not exist in the v11 API. Cancel uses PUT not DELETE, and requires a `supplierLocator` query param.

Checklist:
- [x] Create `src/routes/reservations.js` with route handlers for all eight operations (group reservation endpoints do not exist in v11 API)
- [x] Mount routes in `src/app.js`
- [x] Create `tests/reservations.test.js`:
  - [x] Test: create reservation with reference payload; persist `reservationId` to `state.json`
  - [x] Test: retrieve reservation
  - [x] Test: modify reservation
  - [x] Test: create reservation with full payload
  - [x] Test: create passive reservation (trial account: GDS rejects synthetic confirmation numbers; test verifies endpoint reachability)
  - [x] Test: add passive reservation to existing booking (same trial limitation)
  - [x] Test: modify passive reservation (skips when passive not created)
  - [x] Test: cancel reservation
- [x] Ensure all created reservations are cancelled at end of test run (afterAll cleanup)

Tests (see checklist above).

Success criteria:
- All eight test cases pass; no uncancelled live reservations remain after the test run.

---


## Part 7: Mock Availability endpoint

Goal: Read from a mock availability endpoint to ensure that the tests are running on properties that are definitely available in the pre-production environment.

Workflow context:
- The `availability.json` file has been added to the directory root and represents a mock endpoint which returns available suppliers with their properties for specific check-in and check-out dates. Fields are named `chainCode`/`propertyCode` for consistency with the rest of the codebase.
- Confirmed against the live pre-production API: `chainCode`/`propertyCode` pairs in `availability.json` resolve to real, bookable properties (`availability: "Open"`, non-zero rate offers) for the file's `checkIn`/`checkOut` dates.
- Root cause identified for why this matters: Jest's default test sequencer has no guaranteed file execution order on a fresh run (no test-history cache), so `reservations.test.js` can run before `search.test.js` has populated `state.json`, breaking the property-passing chain. A `globalSetup` script removes this dependency on file-execution order entirely.
- Ensure the properties and dates from `availability.json` are the ones used across all test suites, replacing the current approach of picking a property from a live location search and per-file hardcoded dates.

Checklist:
- [x] Create `src/routes/mock.js` — `GET /mock/availability` route serving `availability.json` contents
- [x] Mount mock route in `src/app.js`
- [x] Create `tests/globalSetup.js` — calls the mock availability route, picks a property, writes `chainCode`, `propertyCode`, `checkIn`, `checkOut` to `tests/state.json` before any test file runs
- [x] Register `globalSetup` in the Jest config (`package.json`)
- [x] Update `tests/search.test.js`: stop persisting `chainCode`/`propertyCode` from the location-search result (location search test now only validates its own response shape, and reuses the seeded dates instead of a second hardcoded date); `search by property ID` and `hotel details` tests read `chainCode`/`propertyCode` from `state.json`
- [x] Update `tests/availability.test.js`, `tests/rules.test.js`, `tests/reservations.test.js`: replace hardcoded `CHECK_IN`/`CHECK_OUT` constants with values read from `state.json`
- [x] Fix related ordering fragility found during verification: `rules.test.js`'s reference-payload test now uses the offer already fetched in its own `beforeAll` instead of `offerId` from `state.json` (previously depended on `availability.test.js` having run first)
- [x] Run full suite locally to confirm the seeded property flows correctly through search, availability, rules, and reservations

Tests:
- Run `npm test` and confirm all suites pass using a property sourced from `availability.json`, independent of Jest's file execution order.
- Verified with `jest --clearCache` (simulating a fresh Docker container with no test-history cache): `reservations.test.js` ran first, before `search.test.js` — all 18 tests still passed.

Success criteria:
- `state.json` is seeded with a `chainCode`/`propertyCode` pair from `availability.json` before any test suite runs, and every downstream suite uses that property and its associated dates.

---

## Part 8: Codebase Review Improvements

Goal: Apply the findings from the codebase review so the suite runs in Docker as required, cannot pass without exercising the endpoints, and carries less duplicated code. Running the tests locally with `npm test` must keep working unchanged.

Workflow context:
- Today `npm test` runs Jest on the host; the container only starts `node src/app.js`, which the tests never call. The README claim that tests run "via docker compose exec" is incorrect.
- There is no `.dockerignore`, so `COPY . .` bakes `.env` and the host `node_modules` into the image.
- Reservation and pagination tests return early (pass) on unexpected responses, so a broken flow can report green.
- Express 5 forwards rejected promises from async handlers to the error middleware, making per-route `try/catch` redundant.
- Most keys written to `state.json` during a run are never read by another suite.

Checklist:

Docker and local execution
- [x] Add `.dockerignore` excluding `.env`, `node_modules`, `.git`, `tests/state.json`
- [x] `scripts/start.sh` builds the image and runs the suite in the container (`docker compose run --rm app npm test`); credentials still come from `env_file`
- [x] `scripts/stop.sh` tears down containers (`docker compose down`)
- [x] Keep `npm test` as the local (non-Docker) entry point, unchanged in behaviour
- [x] Correct the README "Running the tests" section for both local and Docker usage

Test validity
- [x] Reservation create tests (reference and full payload) fail on any error response. No access-group-specific error code was observed (the only configured group books successfully), so none is accepted. Dependent tests (retrieve, modify, add passive, cancel) now fail instead of skipping when create fails
- [x] Pagination tests: search (NYC, 25 miles) returns an `Identifier`, so its presence is now required. Availability was probed against pre-production: 1 property returned 48 offers and 10 properties (the API maximum) returned 494, both with `numberOfPages: 1` and no `Identifier`. The availability test now asserts `Identifier` is present exactly when `numberOfPages > 1`; the pagination test logs and returns when there is a single page
- [x] `auth.test.js`: spy on `axios.post` and assert the token endpoint is called exactly once across two `getToken()` calls

Simplification
- [x] Remove `try/catch` + `next(err)` from all route handlers (Express 5 native async error handling)
- [x] Forward upstream status codes consistently across routes; use `URLSearchParams` for query strings (`/search/details`, pagination routes)
- [x] Create `tests/helpers.js` with `readState` and shared request-body builders (availability query, guest counts); remove the copies from each test file
- [x] Stop persisting unused keys (`offerId`, `offer`, `reservationPnr`, `reservationSupplierLocator`); keep file-local values (`paginationId`, `availabilityPaginationId`, `passiveReservationPnr`) in module variables so `state.json` holds only the `globalSetup` seed
- [x] Add `tests/state.json` to `.gitignore` and remove it from the index
- [x] Load `dotenv` once (`src/app.js`, `scripts/run-tests.js`) with `quiet: true`; remove the other `config()` calls
- [x] Set the 30s timeout in one place (Jest config); remove CLI flags and per-test overrides
- [x] Remove stale guards/messages (`rules.test.js` early return, "run search tests first")
- [x] Sort access-group keys numerically in `scripts/run-tests.js` so `_10` follows `_9`
- [x] `globalSetup.js`: fail with a clear message if `availability.json` `checkIn` is in the past

Tests:
- Run `npm test` locally; all suites pass.
- Run `./scripts/start.sh` (not yet verified — Docker is not installed on the development machine); the same suites pass inside the container, and `docker compose run --rm app ls -a` shows no `.env` in the image.
- Temporarily break a reservation request (e.g. invalid offer ID) and confirm the create test fails rather than skips.
- Verified locally: `npm test` 18/18 passing. With a bogus offer ID, the reference create and its 4 dependent tests failed with the API error shown in the output.

Success criteria:
- Tests run and pass both locally (`npm test`) and in Docker (`./scripts/start.sh`).
- No credentials in the Docker image; `state.json` untracked.
- No test passes by returning early on an unexpected API response.

---

## Approval

Before any changes beyond planning and documentation are made, the agent will wait for explicit user approval. To proceed with Part 2, reply with one of:

- `approve plan` — to proceed with Part 2.
- `request changes: <short notes>` — to request specific edits to this plan.

Once approved the agent will execute tasks in small steps, updating the plan checklist as items are completed and producing short progress updates.
