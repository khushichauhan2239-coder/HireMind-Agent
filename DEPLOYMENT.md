# Deployment notes

The Compose stack is a local development stack, not a production deployment. It intentionally disables secure cookies only for local HTTP. Use HTTPS and `SESSION_COOKIE_SECURE=true` in every hosted environment.

## Required application configuration

| Variable | Purpose | Production guidance |
| --- | --- | --- |
| `DATABASE_URL` or `DB_HOST` / `DB_PORT` / `DB_NAME` / `DB_USER` / `DB_PASSWORD` | PostgreSQL connection | Store in the platform secret manager; require TLS. |
| `NEXT_PUBLIC_API_URL` | API origin compiled into Next.js browser code | Set at build time to the public HTTPS API origin. |
| `CORS_ALLOWED_ORIGINS` | Exact web origins permitted by the API | Comma-separated explicit HTTPS origins; never use `*` with cookies. |
| `SESSION_COOKIE_SECURE` | Secure-only session cookie | Set to `true`. |
| `SESSION_COOKIE_SAMESITE` | Cookie cross-site policy | Keep `lax` when web and API are same-site. Reassess if they are on unrelated sites. |
| `OPENAI_API_KEY` | Optional job-only analysis | Keep server-side; never expose it as a `NEXT_PUBLIC_` variable. |

## Database rollout

Take a backup, apply `backend/schema.sql`, deploy the API, then deploy the frontend with the correct API URL. Readiness checks include the agent audit table. The schema is additive for this feature. Existing databases are not automatically seeded with a default administrator. Use a restricted operational shell to run `python create_admin.py` for initial setup.

## Agent operations

`/agent/run` only exposes four read-only tools. It writes a minimal audit record after each run. A database outage that prevents the audit insert causes the request to fail rather than returning an unaudited result. Never add a write-capable tool without approval, idempotency, transaction handling and before/after audit records.

## Limits

This project does not provide a legal compliance certification, applicant tracking integrations, email delivery, rate limiting, SSO, enterprise secrets management, a vector database or a model-hosting service. Add and review those integrations before production use.
