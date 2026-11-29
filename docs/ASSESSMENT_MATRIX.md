# EduSphere assessment evidence matrix

Statuses: NOT STARTED, IMPLEMENTED, VERIFIED, BLOCKED, NOT APPLICABLE.

| ID | Requirement | Implementation | Tests/evidence | Status | Risk / next action |
|---|---|---|---|---|---|
| A01 | Learner/author frontend | `web/app/page.tsx`, `src/workflows.ts` | 5 role-login Playwright tests; author-to-learner lesson and learner-to-admin rubric browser tests passed | NOT STARTED | Partial interface, accessibility and remaining role workflows |
| A02 | Core LMS APIs | `src/app.ts`, `src/domain/learning.ts` | API tests, PostgreSQL and browser smoke | NOT STARTED | Partial implementation; remaining endpoint and failure coverage pending |
| A03 | Learning data model | `db/migrations/001_initial.sql` | migration previously applied and local backup restored | NOT STARTED | Partial schema; immutable versions, rubric history and integrity remain incomplete |
| A04 | Five roles and authorization | `src/middleware/auth.ts`, `src/domain/learning.ts` | `tests/postgres.integration.test.ts` | NOT STARTED | Partial implementation; token revocation and full resource authorization remain |
| A05 | Python grading/content utilities | `services/grading/app.py`, `src/workflows.ts` | prior 4 pytest tests; service health 200 | NOT STARTED | Internal-token rubric endpoint added; full integration test and immutable rubric rules pending |
| A06 | FastAPI analytics | `services/analytics/app.py`, `src/workflows.ts` | instructor PostgreSQL-to-FastAPI smoke; service health 200 | NOT STARTED | Partial analytics; expand test coverage and validate indicator semantics |
| A07 | Progress and assessment engine | `src/domain/learning.ts` | learning and incident exercise tests | NOT STARTED | Partial implementation; durable grading history, reconciliation and rule coverage remain incomplete |
| A08 | EdTech integrations | `src/integrations.ts`, `src/worker.ts`, `src/workflows.ts` | local S3rver upload/download authorization and mock video test; sandbox notification smoke | NOT STARTED | No external provider verified; payment, email/calendar are local simulations only; webhook missing |
| A09 | Docker LMS environment | `docker-compose.yml`, Dockerfiles | all images built; PostgreSQL/API/Redis healthy; frontend and Python health HTTP 200 | NOT STARTED | Worker functional jobs and health checks, clean reproducibility and security hardening pending |
| A10 | Git/content governance | `.github/PULL_REQUEST_TEMPLATE.md`, `.github/CODEOWNERS`, `docs/MIGRATION_REVIEW.md` | local file review | NOT STARTED | Independent review, branch protection and version history pending |
| A11 | CI/CD | `.github/workflows/ci.yml` | local file review | NOT STARTED | Partial workflow; remote CI, container scans and release gates pending |
| A12 | Workflow testing | `tests/video-payment.integration.test.ts`, `e2e/roles.spec.ts` | 4 prior API tests; 5 role browser tests and 2 browser journeys passed | NOT STARTED | More negative, concurrency and browser workflow cases remain |
| A13 | API documentation | `docs/openapi.yaml`, `docs/EduSphere.postman_collection.json` | Swagger HTTP 200 previously; generated collection has 33 requests | NOT STARTED | Endpoint schemas and success/error examples incomplete; revalidate Swagger and collection end to end |
| A14 | Cloud deployment | `docs/MESSAGE4_EVIDENCE.md`, `docker-compose.internal.yml` | local backup/restore and matching row counts | NOT STARTED | Actual cloud hosting, HTTPS and private network not verified |
| A15 | Incident simulation/RCA | `tests/incidents.integration.test.ts`, `docs/INCIDENT_EXERCISES.md` | 5 synthetic exercises passed | NOT STARTED | No production-style log investigation, certificate revocation, provider failure recovery or full RCA evidence |
