# Travelport TripServices Stays API Test Suite

## Overview

This project is an integration test suite for the Travelport TripServices Stays API (v11, pre-production). It validates all Stays endpoints required before building a hotel booking platform: authentication, hotel search and details, availability, rules, and reservations.

The suite uses a minimal Express.js app as a local proxy to the Travelport API. Tests call the local Express routes, which forward requests to `api.pp.travelport.net`. Credentials are read from a `.env` file at startup. A Jest `globalSetup` step (`tests/globalSetup.js`) runs before any test file: it reads `availability.json` — a mock endpoint, served locally via `GET /mock/availability`, listing properties known to have live availability in pre-production — and seeds `tests/state.json` (untracked) with a `chainCode`/`propertyCode` pair and check-in/check-out dates. Every suite reads that seed, so suites do not depend on file execution order. Setup fails if the `availability.json` check-in date is in the past.

Live reservations created during a test run are cancelled by the end of it: the cancel test cancels one, and `afterAll` cancels any that remain.

### Test coverage

| Suite | File | Tests |
|---|---|---|
| Authentication | `tests/auth.test.js` | Token fetch, token caching |
| Hotel Search and Details | `tests/search.test.js` | Search by location, search by property, hotel details, pagination |
| Hotel Availability | `tests/availability.test.js` | Availability query, pagination |
| Hotel Rules | `tests/rules.test.js` | Rules via reference payload, rules via full payload |
| Hotel Reservations | `tests/reservations.test.js` | Create (reference + full payload), retrieve, modify, cancel, create passive, add passive, modify passive |

## Testing tools

- **Jest** — test runner, assertions, and lifecycle hooks (`beforeAll`, `afterAll`). Tests run sequentially with `--runInBand`.
- **supertest** — makes HTTP requests against the Express app in-process without binding a network port.
- **Express.js** — thin proxy layer; each route forwards requests to the Travelport API with the required authentication headers.
- **axios** — HTTP client used by the proxy layer and for the OAuth2 token fetch.

## Prerequisites

- A `.env` file in the project root containing valid Travelport TripServices credentials:

```
BASE_URL=https://api.pp.travelport.net/11
AUTH_URL=https://auth.pp.travelport.net/oauth/token
GRANT_TYPE=password
TP_USERNAME=<your_username>
TP_PASSWORD="<your_password>"
CLIENT_ID=<your_client_id>
CLIENT_SECRET=<your_client_secret>
XAUTH_TRAVELPORT_ACCESSGROUP=<your_access_group_uuid>
```

To test against multiple access groups, replace the single variable with suffixed variants — one per group:

```
XAUTH_TRAVELPORT_ACCESSGROUP_1=<first_uuid>
XAUTH_TRAVELPORT_ACCESSGROUP_2=<second_uuid>
```

The runner iterates over all suffixed variants in numeric suffix order. If no suffixed variants exist it falls back to the bare `XAUTH_TRAVELPORT_ACCESSGROUP` value.

## Running the tests

### Locally (Node.js required)

```sh
npm install
npm test
```

### In Docker

```sh
./scripts/start.sh   # builds the image and runs the suite in a container
./scripts/stop.sh    # removes the container and image
```

Credentials are passed to the container from `.env` via `env_file`; `.env` is excluded from the image by `.dockerignore`.

`npm test` runs all five test suites once per access group defined in `.env`. Results are printed to the terminal.

To run the authentication suite in isolation:

```sh
npm run test:auth
```

## Notes

- Tests and hooks time out after 30 seconds. The Travelport pre-production environment can be slow under load; re-running the suite usually resolves transient timeouts.
- Pre-production returns all availability rates in a single page, so the availability pagination test logs and returns without calling the pagination endpoint.
- Passive reservation tests (create passive, add passive) are constrained by the trial account: the Travelport GDS validates hotel confirmation numbers against real supplier records, so synthetic values are rejected. These tests verify the endpoint is reachable and accept the known error code (13011) as a pass condition. Modify passive is skipped when no passive reservation was created.
- Reservation tests require an access group with booking rights. If create fails, the create test and the tests depending on it (retrieve, modify, add passive, cancel) fail with the API error.
- The `XAUTH_TRAVELPORT_ACCESSGROUP` value may change between sessions on the trial configuration. Update it before running the suite if authentication errors occur.
