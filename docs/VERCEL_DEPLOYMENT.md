# Vercel deployment preparation

This branch adds a Vercel Services configuration for the Next.js frontend,
Express API, FastAPI grading service, FastAPI analytics service and BullMQ
worker. Local Docker Compose files remain the source of truth for local
development and are unchanged.

Vercel's current documentation lists Services as beta on all plans and
Daemons as public beta. The Hobby plan is free and lists 4 active CPU-hours,
360 GB-hours of provisioned memory, 1,000,000 function invocations and a
300-second maximum function duration. The current pricing page lists a
separate Daemons allowance of 5 active CPU-hours/month and 420 GB-hours/month
of provisioned memory; verify the account dashboard before relying on it.
These quotas are not a guarantee of eligibility or sufficient capacity for a
production LMS.

## Vercel project settings

- Connect the GitHub repository and select branch `main` for production.
- Set the project framework to **Services**. Vercel Services and Daemons are
  currently documented as beta/public-beta features; confirm availability in
  the account before deployment.
- Keep the project root at repository root and use the committed `vercel.json`.
- Enable Preview deployments for pull requests and Production deployments only
  after protected-branch checks pass.
- Do not add secrets to GitHub or this repository.

`vercel.json` exposes `/api/*` to the API service and all other paths to the
frontend. The API receives the original `/api/v1/...` path, matching Express.
The API service receives private bindings for grading and analytics. The
worker is a Vercel Daemon and is not an HTTP endpoint.

## Environment variables

Set these in Vercel Production and Preview environments as appropriate:

```text
DATABASE_URL
JWT_SECRET
SERVICE_TOKEN
REDIS_URL
WEBHOOK_SECRET
S3_ENDPOINT
S3_BUCKET
S3_ACCESS_KEY
S3_SECRET_KEY
S3_REGION
JWT_EXPIRES_IN (optional)
```

`GRADING_URL` and `ANALYTICS_URL` are injected by the API service bindings and
must not be hard-coded. The frontend uses same-origin `/api` on Vercel. Do not
set `ENABLE_PAYMENT_SIMULATOR` in a production environment.

Use TLS URLs for external services: `postgresql://...?...sslmode=require` and
`rediss://...`. Use a Neon database and Upstash Redis only after confirming the
selected account's free-tier and data-retention terms. Configure an
S3-compatible bucket separately; Vercel does not replace the application's
object-storage contract.

## Safe first deployment sequence

1. Create or select a personal Vercel Hobby project connected to the GitHub
   repository. Do not start a paid trial or add a payment method.
2. Confirm Services and Daemons are enabled for that account and that the
   displayed quota is sufficient. Daemons are production-only and consume the
   account's daemon allowance.
3. Create an isolated Neon database and Upstash Redis database. Do not reuse
   any previous project database or Redis instance.
4. Add the environment variables above through Vercel's encrypted settings.
5. Run migrations once against the new database from a controlled shell:

   ```powershell
   $env:DATABASE_URL='<private Neon URL>'
   npm ci
   npm run db:migrate
   npm run db:seed
   Remove-Item Env:DATABASE_URL
   ```

   Review the seed output and use synthetic credentials only. Never run these
   commands against the existing local database.
6. Deploy a Preview from `feat/vercel-deployment` and verify `/health`, `/ready`,
   `/docs`, `/openapi.json`, all five demo logins, grading, certificates and a
   worker health-check job. Vercel Daemons do not accept inbound HTTP, so worker
   verification is through logs/queue processing.
7. After human review and protected-branch checks, merge to `main` and promote
   the production deployment through the GitHub-connected Vercel project.

## Limits and blockers

Vercel Hobby is free for personal projects, but the application still depends
on external PostgreSQL, Redis and S3-compatible storage. Services/Daemons are
beta features with account-specific availability and quotas. No live cloud
resource, quota, free-tier eligibility, domain, webhook or external storage
connection has been verified by this repository change.

References: [Vercel Services](https://vercel.com/docs/services), [Vercel Hobby
plan](https://vercel.com/docs/plans/hobby), [Vercel Daemons](https://vercel.com/daemons).

The existing worker remains intact and is packaged separately for the Daemon;
it has not been replaced with a request-bound function. If Daemons are not
enabled for the account, deploy the worker on a separate free/approved
persistent-worker host or stop before production promotion.
