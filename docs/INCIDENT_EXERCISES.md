# Controlled incident exercises

Executed `tests/incidents.integration.test.ts` inside the isolated Docker network: 5 tests passed. The fixture creates a new synthetic course, users, enrollment and assessment. These exercises do not represent real production incidents; the test assertions and database queries are the captured evidence. No existing business records were altered.

| Scenario | Reproduction and observed cause | Correction and recovery | Regression evidence / limitation |
|---|---|---|---|
| Incorrect grade | Grading input deliberately assigns 10 instead of 90. Root cause in this exercise is incorrect assessor input, not a proven algorithm defect. | Learner requests re-evaluation; administrator enters corrected rubric score and feedback; persisted score becomes 90. | Test checks both grades and corrected feedback. No historic grade audit trail or incident log investigation was demonstrated. |
| Duplicate attempts | Two simultaneous requests for an assessment with limit one reproduce the race. | Enrollment row locking serializes requests; one succeeds, one returns 409. | Test queries PostgreSQL and confirms exactly one attempt. No production log analysis was performed. |
| Progress desynchronization | Test directly inserts an out-of-order completed progress row for lesson two while lesson one is incomplete. | Video remains locked; completing lesson one restores access. | Test observes 404 before and 206 after correction. The inconsistent row is not repaired automatically; an operational reconciliation tool is still required. |
| Broken video access | Test sends a byte range beyond the mock file size. | Server returns 416; a valid range subsequently returns 206. | Test verifies both responses. This is a malformed-request exercise, not an external video-provider outage or a full service incident. |
| Incorrect certificates | Test attempts to forge a passing threshold and to issue a certificate for another user. | API rejects the forged body and administrator issuance attempt. | Test verifies 400 and 403. No wrongly issued certificate was injected or revoked, and recovery/revocation tooling remains absent. |

These exercises cover preventive and recovery behaviors only. The assessment's full A15 incident requirement remains open: capture meaningful logs, reproduce realistic defects including already-issued incorrect certificates and provider failure, identify underlying defects, implement and verify corrective fixes and recovery procedures, and preserve a complete RCA and audit trail.
