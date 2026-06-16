# Travelport TripServices Stays API Test

## Business Requirements

After signing up for Travelport TripServices credentials.  A testing framework is required to test all Stays endpoints before building out a new Hotel booking platform.

Endpoints under the following areas need to be tested thoroughly.

- Authentication
- Hotel Search 
- Hottel Details
- Hotel Availability
- Hotel Rules
- Hotel Reservation

An overview of the Stays API can be found at https://developer.travelport.com/docs/stays with a more comprehensive overview in the API references documentation here - https://developer.travelport.com/apis/stays

## Limitations

Only implement the bare minimum backend code that is needed for the tests.  There is no requirement for a front end.

## Technical Decisions

- Express.js backend
- Everything packaged into a Docker container
- Use "npm" as the package manager for node modules in the Docker container
- Start and Stop scripts to run the tests

## Starting Point

The credentials needed to authenticate and receive a token are contained in the .env file.  Each time the tests run there may be a different value for 'XAUTH_TRAVELPORT_ACCESSGROUP_1G' to reflect our Trial configuration.  The pre-production base url is also contained in the .env file.

## Coding standards

1. Use latest versions of libraries and idiomatic approaches as of today
2. Keep it simple - NEVER over-engineer, ALWAYS simplify, NO unnecessary defensive programming. No extra features - focus on simplicity.
3. Be concise. Keep README minimal. IMPORTANT: no emojis ever
4. When hitting issues, always identify root cause before trying a fix. Do not guess. Prove with evidence, then fix the root cause.

## Working documentation

All documents for planning and executing this project will be in the docs/ directory.
Please review the docs/PLAN.md document before proceeding.