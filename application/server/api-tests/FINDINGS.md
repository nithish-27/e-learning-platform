These notes are written by hand after investigating each failure and gap seen while building and running the suite. Everything else in this report is generated from the run.

**Defects found and fixed**

- **OpenAPI document did not list 413 for JSON bodies (documentation defect).** The server answers `413 PAYLOAD_TOO_LARGE` to any JSON body over 100 kB (1 MB for E18), which the E01 large-body test showed, but the OpenAPI operations listed 413 only for E11 and E18. Fixed in `application/server/src/docs/openapi.js`: every operation with a JSON body now documents 413; `docs/api/openapi.json` regenerated. Server behaviour did not change.

**Application behaviour**

- No test failed because of server behaviour. Every documented endpoint is implemented and behaved as the contract and the OpenAPI document describe.
- Failures seen while writing the suite were test-side and were fixed in the tests, not the API: fixtures registered more than the 10 accounts the register limiter allows per 15 minutes (the server correctly answered 429), and one expectation was loosened to "401 or 404" before being pinned to the implemented 401 for a valid token whose user no longer exists.

**Open observations (not defects, no change made)**

- `OPTIONS` requests get Express's automatic `200` with an `Allow` list and no CORS headers. OPTIONS is not in the contract and cross-origin access stays refused.
- Unsupported methods on known paths answer `404 NOT_FOUND`, not `405`. The contract does not ask for 405.
- `500 INTERNAL_ERROR` is documented on every operation but cannot be produced over HTTP without fault injection; the error handler unit tests (`application/server/test/lib.test.js`) cover it, including that no internal detail leaks.
- `429` is documented on every operation because one limiter covers all `/api` routes. The suite exercises it on login, register, refresh and the shared 300-request limit rather than on each endpoint.
- Rate limit counters live in memory per process. With several API instances they would need a shared store.
