# Message 4 evidence and remaining work

## Focused checks
- `tests/video-payment.integration.test.ts`: four tests passed in `edusphere-message4-tests`, using the private Docker network, PostgreSQL, an in-process S3rver, and authenticated Python grading service. The tests exercise five role logins, S3 owner upload/download and cross-user denial, paid-course free-enrollment rejection, idempotent simulated confirmation, locked/cross-user video denial, video byte-range access, assignment duplicate rejection, rubric result and re-evaluation.
- A PostgreSQL custom-format backup was restored using `pg_restore --exit-on-error` into `edusphere_restore_check_20261129`. Source and restored row counts matched at the time: 17 users, 6 courses, 6 enrollments. The backup is `/tmp/edusphere-message4.dump` inside the database container; it is ephemeral and is not an off-host backup.
- Host ports 55432 and 55433 could not be bound (Windows socket permission error). `docker-compose.internal.yml` starts PostgreSQL on the private Compose network without host ports.
- MinIO image `minio/minio:RELEASE.2025-04-22T22-12-26Z` failed to pull and its Quay equivalent returned 401. An independent S3rver local test passed; no external storage provider has been verified. S3rver is a development-only dependency and its transitive findings require review.
- The frontend image build containing the MCQ and rubric forms succeeded. No browser end-to-end run was performed.
- No controlled incident simulations were executed.

## Deployment status
No cloud application, DNS, HTTPS, reverse proxy, private cloud database connection, external storage, independent worker, or monitoring has been deployed or verified. `docker-compose.production.yml` and `deploy/Caddyfile` are untested drafts, not deployment evidence. Frontend API URL currently defaults to localhost at build time and must be configured correctly for a real hostname. Production secrets, storage configuration, backup retention, restore automation, security review, and incident simulations remain required. The local payment confirmation is a simulation only and requires `ENABLE_PAYMENT_SIMULATOR=true`; it must not be enabled for a real deployment. A paid checkout provider and independently authenticated webhook do not yet exist.

Vercel Hobby is restricted to personal/non-commercial use: https://vercel.com/legal/terms. Upstash lists a free tier but adding a payment method can switch free resources to pay-as-you-go: https://upstash.com/docs/redis/howto/upgrade-database. Account-specific eligibility, private networking, persistent worker compatibility, and zero-cost deployment are not verified. The user must select and authorize eligible separate accounts and configure secrets without sharing them in source control; do not create a paid plan or add a card.

## Incident simulations
All five requested controlled incident reproductions, investigation logs, corrections, and RCA reports remain unperformed. Passing preventive tests are not incident simulations.
