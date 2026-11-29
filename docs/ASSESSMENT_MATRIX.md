# EduSphere assessment evidence matrix

Statuses: NOT STARTED, IMPLEMENTED, VERIFIED, BLOCKED, NOT APPLICABLE.

| ID | Requirement | Implementation | Tests/evidence | Status | Risk / next action |
|---|---|---|---|---|---|
| A01 | Learner/author frontend | `web/app/page.tsx`, `src/workflows.ts` | Next.js build; browser workflow not tested | NOT STARTED | Partial course, lesson, attempt, feedback and report UI; rubric, richer assessment and role workflows missing |
| A02 | Core LMS APIs | `src/app.ts`, `src/domain/learning.ts` | `tests/api.test.ts`, PostgreSQL smoke | IMPLEMENTED | Core persistence verified; broader endpoint coverage pending |
| A03 | Learning data model | `db/migrations/001_initial.sql` | migration inspection | IMPLEMENTED | Requires fresh DB migration |
| A04 | Five roles and authorization | `src/middleware/auth.ts`, `src/domain/learning.ts` | `tests/postgres.integration.test.ts` | NOT STARTED | Partial implementation; token revocation and full resource authorization remain |
| A05 | Python grading/content utilities | `services/grading/app.py`, `src/workflows.ts` | prior 4 pytest tests; service health 200 | NOT STARTED | Internal-token rubric endpoint added; full integration test and immutable rubric rules pending |
| A06 | FastAPI analytics | `services/analytics/app.py`, `src/workflows.ts` | instructor PostgreSQL-to-FastAPI smoke; service health 200 | NOT STARTED | Partial analytics; expand test coverage and validate indicator semantics |
| A07 | Progress and assessment engine | `src/domain/learning.ts` | `tests/learning.test.ts` | IMPLEMENTED | Requires persistence, deadlines and re-evaluation integration |
| A08 | EdTech integrations | `src/integrations.ts`, `src/worker.ts`, `src/workflows.ts` | local S3rver upload/download authorization and mock video test; sandbox notification smoke | NOT STARTED | No external provider verified; payment, email/calendar are local simulations only; webhook missing |
| A09 | Docker LMS environment | `docker-compose.yml`, Dockerfiles | all images built; PostgreSQL/API/Redis healthy; frontend and Python health HTTP 200 | NOT STARTED | Worker functional jobs and health checks, clean reproducibility and security hardening pending |
| A10 | Git/content governance | `.github/PULL_REQUEST_TEMPLATE.md`, `.github/CODEOWNERS`, `docs/MIGRATION_REVIEW.md` | local file review | NOT STARTED | Independent review, branch protection and version history pending |
| A11 | CI/CD | `.github/workflows/ci.yml` | local file review | NOT STARTED | Partial workflow; remote CI, container scans and release gates pending |
| A12 | Workflow testing | `tests/video-payment.integration.test.ts` | 4 tests passed against PostgreSQL, S3rver and Python | NOT STARTED | Partial API coverage; Playwright and remaining workflows not executed |
| A13 | API documentation | `docs/openapi.yaml`, `docs/EduSphere.postman_collection.json` | Swagger HTTP 200 | NOT STARTED | Specification and collection remain incomplete |
| A14 | Cloud deployment | `docs/MESSAGE4_EVIDENCE.md`, `docker-compose.internal.yml` | local backup/restore and matching row counts | NOT STARTED | Actual cloud hosting, HTTPS and private network not verified |
| A15 | Incident simulation/RCA | - | - | NOT STARTED | Message 4 |
