# EduSphere assessment submission

Evidence reflects the checks reported on 30 November 2026. This is a demonstration deployment, not a claim that all production requirements have been verified. The [assessment matrix](ASSESSMENT_MATRIX.md) maps the original assessment's 15 objectives, subrequirements and outstanding gaps; its older percentages are historical estimates, not awarded marks.

## Submission links

- [Live application](https://edusphere-navy.vercel.app) — public HTTP 200.
- [API base](https://edusphere-navy.vercel.app/api/v1) — login and selected authenticated reads verified; the base itself is not a documented index endpoint.
- [Health](https://edusphere-navy.vercel.app/health), [readiness](https://edusphere-navy.vercel.app/ready), [Swagger](https://edusphere-navy.vercel.app/docs), [OpenAPI](https://edusphere-navy.vercel.app/openapi.json) — HTTP 200.
- [GitHub repository](https://github.com/Naik1437/EduSphere) and [seven-job CI run](https://github.com/Naik1437/EduSphere/actions/runs/46299241277) — passed for commit `62bb5bcd86cc4efd01c273997af46643f985cc7a`. This documentation commit is newer; consult its own CI run for its status.
- [Postman collection](EduSphere.postman_collection.json); [OpenAPI source](openapi.yaml).

## Setup, architecture and data flow

The [project README](../README.md) contains prerequisites, local Compose setup, migration/seed guidance, test commands, and Mermaid architecture, ER and service/data-flow diagrams. [Vercel deployment notes](VERCEL_DEPLOYMENT.md) describe service boundaries and required environment variable names. PostgreSQL owns business records; Express enforces authorization and workflow rules; Python provides grading and analytics. Redis queues work for BullMQ; S3-compatible storage holds objects. Local Compose and Vercel have different routing and networking.

For an isolated database, set `DATABASE_URL` securely, then run `npm ci`, `npm run db:migrate`, and `npm run db:seed`. Migrations change the target database: verify its identity first. Do not run seed commands against a database containing real users or reuse the demo password for real deployments. Use a separate test database for integration tests.

## Synthetic demonstration users

The seed defines `learner@edusphere.test`, `instructor@edusphere.test`, `author@edusphere.test`, `assessor@edusphere.test` and `admin@edusphere.test`, with synthetic seed password `EduSphere123!`. All five API logins succeeded in the prior live smoke check. These are public demonstration credentials, not production credentials; disable or replace them before handling real data.

## Evidence and test scope

- The linked remote CI run passed frontend, backend verification, grading and analytics Python jobs, production dependency audit, container images and browser checks. It does not establish cloud service connectivity.
- The existing matrix records 10 isolated PostgreSQL integration tests, history/authentication/webhook regressions, and a prior local Playwright 9/9 run. See also [local verification](MESSAGE5_EVIDENCE.md) and [incident exercises](INCIDENT_EXERCISES.md). Historical documents describe the state at their dates and may predate later fixes/deployment.
- Live learner login, course and certificate list reads were successful. Earlier live API checks verified all five roles and the expected certificate/report authorization responses. Live enrollment, progress, grading and certificate issuance were not verified in the latest smoke check.
- The production dependency audit CI job passed. Development dependency findings were previously reported; they were not reassessed in the latest smoke check.

## Security and known limitations

- A database credential was previously exposed and must be rotated by the account owner; rotation has not been verified. Update dependent secret stores and confirm old access is revoked without printing credentials.
- Live grading and analytics service connectivity, Redis, private S3 upload/download and BullMQ worker processing remain unverified. No claim of a successful provider transaction or production job is made.
- Email, calendar and payment flows are sandbox simulations; video is an assessment-permitted mock. External provider delivery is unverified.
- Private database networking, production backup/restore, monitoring, full endpoint documentation parity and independent PR approval remain unverified. Public HTTPS alone does not prove private networking.
- Branch protection must remain enabled; obtain an independent review before merging. A demo recording or scheduled live demonstration remains to be supplied.

## Suggested recording

1. Open the public application and sign in as the learner; show the catalog, available lessons and any existing certificate.
2. Demonstrate an assessment journey only if a suitable synthetic course and unused attempt are available; explain any live grading limitation honestly.
3. Sign in as author, instructor, assessor and administrator; show the relevant role controls and reports without exposing personal data.
4. Show Swagger, the architecture/ER/data-flow diagrams, the CI run and the assessment matrix. Explain simulated integrations and outstanding checks.
