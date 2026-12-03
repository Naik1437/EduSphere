# EduSphere

EduSphere is an educational learning-management application with learner, instructor, author, assessor and administrator workflows. PostgreSQL is the business system of record; the Node API applies authentication and workflow rules; FastAPI services calculate grades and analytics.

## Evaluator verification — 3 December 2026

- **Verified baseline:** [GitHub Actions run 46258446313](https://github.com/Naik1437/EduSphere/actions/runs/46258446313) passed on commit `765ed22`.
- **Current checks:** [GitHub Actions](https://github.com/Naik1437/EduSphere/actions).
- Passing jobs include backend build/tests, frontend production build, grading and analytics Pytest, dependency audit, container images and role-based Playwright browser checks.
- The repository is public for evaluation and the default branch has required status checks. Earlier assessment-matrix wording about remote CI being unverified predates this successful run; it is retained as historical detail, not the current CI result.
- Full public hosting, real payment/email/calendar integrations, production private networking, independent review and assessor acceptance remain unverified.

## Local setup

Prerequisites: Docker with Compose, Node.js 22 and npm. From PowerShell in this directory, set local-only secrets and start the stack:

```powershell
$env:JWT_SECRET = 'replace-with-a-unique-local-secret-32-characters-or-longer'
$env:SERVICE_TOKEN = 'replace-with-a-different-unique-local-secret'
docker compose -f docker-compose.yml -f docker-compose.internal.yml up -d --build
```

The internal override leaves PostgreSQL accessible only on the Docker network. On a fresh database, apply migrations and synthetic seed using Node with a suitable `DATABASE_URL`, or run the migration and seed scripts from a container attached to the Compose network. The Docker API image does not currently run migrations automatically. Never use local sample passwords in deployment.

Local UI: http://localhost:3000; API: http://localhost:4000; Swagger: http://localhost:4000/docs/. Browser API URL is configured at build time and currently defaults to localhost. This must be changed for a real host.

Seeded synthetic accounts are `learner@edusphere.test`, `instructor@edusphere.test`, `author@edusphere.test`, `assessor@edusphere.test`, and `admin@edusphere.test`; the local seed password is `EduSphere123!`.

## Verification

`npm ci`, `npm run build`, and `npm test` run backend checks. `npx playwright test` runs browser tests and defaults to the installed Windows Edge path; set `PLAYWRIGHT_BROWSER_PATH` to use another compatible executable. `tests/video-payment.integration.test.ts` requires PostgreSQL, Python grading and S3rver; see [Message 4 evidence](docs/MESSAGE4_EVIDENCE.md). Python service checks use pytest and their individual `requirements.txt` files. These tests use synthetic data and may create records in the configured test database; use an isolated database.

## Architecture

```mermaid
flowchart LR
  browser[Browser / Next.js] --> api[Express API]
  api --> db[(PostgreSQL)]
  api --> grading[FastAPI grading]
  api --> analytics[FastAPI analytics]
  api --> redis[(Redis / BullMQ)]
  redis --> worker[Worker]
  worker --> db
  api --> s3[S3-compatible storage]
```

## Data model

```mermaid
erDiagram
  USERS ||--o{ COURSES : owns
  COURSES ||--o{ TOPICS : contains
  TOPICS ||--o{ LESSONS : contains
  USERS ||--o{ ENROLLMENTS : has
  COURSES ||--o{ ENROLLMENTS : has
  ENROLLMENTS ||--o{ PROGRESS : tracks
  COURSES ||--o{ ASSESSMENT_VERSIONS : defines
  ASSESSMENT_VERSIONS ||--o{ ATTEMPTS : has
  ATTEMPTS ||--o| SUBMISSIONS : contains
  ATTEMPTS ||--o| GRADES : receives
  COURSES ||--o{ CERTIFICATES : issues
```

## Service/data flow

```mermaid
sequenceDiagram
  participant L as Learner browser
  participant A as Express API
  participant D as PostgreSQL
  participant G as Python grading
  L->>A: Submit authenticated MCQ answers
  A->>D: Lock attempt and fetch assessment version
  A->>G: Send answers and server-owned key over service-authenticated request
  G-->>A: Calculated score
  A->>D: Persist result and commit
  A-->>L: Grade result
```

## Operations and limitations

Local S3rver, simulated payment/email/calendar, and a mock video do not establish external provider integrations. Payment simulation is off unless explicitly enabled. Assessment history and full authorization, Playwright workflow coverage, OpenAPI/Postman examples, incident investigations, production security and cloud deployment remain incomplete. The exact evidence and known blockers are tracked in [the assessment matrix](docs/ASSESSMENT_MATRIX.md) and [Message 4 evidence](docs/MESSAGE4_EVIDENCE.md).

Draft Caddy and production Compose files are not a verified release: configure a valid domain and HTTPS, private database access, TLS Redis, service credentials, storage, monitoring and off-host backup retention before any deployment. For backup, run `pg_dump -Fc` against the intended isolated database, store the artifact securely off host, and regularly restore into a separate empty database with `pg_restore --exit-on-error`; compare data and exercise the restored application. A local restore comparison is recorded in the evidence file, not a substitute for production backups.

For a hosted release, confirm eligible free accounts, isolated databases/credentials, HTTPS and hosting configuration. Repository publication and hosted CI are now verified; a complete application deployment and cloud private networking are not established by the CI result. Submit genuine demonstration evidence, diagrams, API documentation and known limitations.
