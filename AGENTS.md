# EduSphere Agent Instructions

## Scope
EduSphere is one integrated LMS. PostgreSQL owns business data; the Express API owns authentication and learning workflows. This workspace is isolated at `C:\Users\neele\EduSphere`.

## Architecture
- `src/`: TypeScript Express REST API and domain services.
- `db/migrations/`: ordered PostgreSQL migrations and seed SQL.
- `tests/`: API and domain regression tests.
- Future services: Next.js UI, FastAPI analytics/grading, Redis/BullMQ worker.

## Security and data rules
Five roles are supported: learner, instructor, course author, assessor, administrator. Authorization is server-side and resource-aware. Assessment versions are immutable; attempts are limited transactionally; certificates are issued only after eligibility checks. Use synthetic data and never commit secrets.

## Five-message plan
1. Foundation/core backend: A02, A03, A04, A07 (current batch).
2. Frontend plus Python utilities/analytics: A01, A05, A06.
3. Integrations, Docker, governance, CI/CD and API docs: A08-A11, A13.
4. Workflow tests, deployment and incident simulations: A12, A14, A15.
5. Consolidated verification, repairs and submission evidence.

## Commands
`npm install`; `npm run build`; `npm test`; `npm run db:migrate`; `npm run db:seed`; `npm run dev`.

## Current batch completion
Message 3 is in progress: integrations, containers, governance, CI and documentation, plus unresolved Message 1–2 security and functionality gaps. Do not start Message 4 without explicit instruction. A partial assessment is not verified.
