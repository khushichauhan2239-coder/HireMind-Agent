# HireMind AI Advanced

An evidence-led hiring workspace built with Next.js, FastAPI and PostgreSQL. This edition keeps the candidate, recruiter and administrator workflows, adds a bounded and auditable agent runtime, removes browser-side localhost API URLs, and avoids shipping a default administrator password.

## Start the complete stack with Docker

1. Install Docker Desktop and start it.
2. From this folder, create the private local environment file:

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```

   Replace `DB_PASSWORD` with a long local-only password. Never commit `.env`.

3. Build and start the database, API and web app:

   ```powershell
   docker compose up --build
   ```

4. In a second PowerShell window, create the first administrator interactively:

   ```powershell
   docker compose exec api python create_admin.py
   ```

   The script prompts for the email and password and requires 12 or more characters. It does not print or save the password.

5. Open [http://localhost:3000](http://localhost:3000). Register recruiter and candidate accounts from the UI.

The API is at [http://localhost:8000](http://localhost:8000); interactive API docs are at [http://localhost:8000/docs](http://localhost:8000/docs). PostgreSQL data persists in the `hiremind_postgres` volume. The schema is initialized when that volume is first created.

## Start services without Docker

Configure PostgreSQL, then run the schema once:

```powershell
cd backend
Copy-Item .env.example .env
notepad .env
psql -U postgres -d hiremind -f schema.sql
python -m pip install -r requirements.txt
python create_admin.py
uvicorn main:app --reload --port 8000
```

In another PowerShell window:

```powershell
cd frontend
Copy-Item .env.local.example .env.local
npm ci
npm run dev
```

For an existing database, apply `backend/schema.sql` as a migration before starting the new API. Back up the database first. The migration adds the agent audit table and does not create a starter admin account.

## Agent workspace

The recruiter workspace at `/ai-agent` includes the existing skill-evidence review, structured interview kit and consent-gated job-only AI analysis. The controlled runtime is in `backend/agents/` and is exposed through `POST /agent/run`.

Available tasks are `job_brief`, `pipeline_summary`, `shortlist` and `interview_guide`. Requests are typed and parameterized. Admins can inspect any role; recruiters can inspect their own and shared roles. Candidate data is only included in the recruiter-facing shortlist response when the recruiter is authorized for that role. The agent has no write tools, cannot change hiring stages and cannot make a selection decision. Each run requires human review and creates a minimal audit record that excludes prompts, resumes, names and emails.

To run the safety policy unit tests:

```powershell
cd backend
python -m unittest discover -s tests -v
```

## Optional OpenAI analysis

OpenAI job analysis is disabled until `OPENAI_API_KEY` is configured. The user must opt in on the page before a job's title, listed skills and description are sent. Candidate names, applications and resume text are excluded. API usage may incur separate charges.

## Production checklist

- Use managed PostgreSQL with backups and TLS; keep `DATABASE_URL` and secrets in the hosting secret manager.
- Set `SESSION_COOKIE_SECURE=true` and `SESSION_COOKIE_SAMESITE=lax` behind HTTPS.
- Set `CORS_ALLOWED_ORIGINS` to the exact deployed frontend origin or origins.
- Set `NEXT_PUBLIC_API_URL` to the deployed API origin at frontend build time.
- Create the first administrator through the protected bootstrap command, then restrict shell access.
- Rotate secrets and use separate database credentials for development, staging and production.
- Review data retention, privacy notices, accessibility, threat model and hiring-law requirements before handling real candidate records.
- Add rate limiting, alerting, managed secret rotation and operational backups at the hosting layer before public launch.

See [backend/agents/README.md](backend/agents/README.md) for the agent boundaries and tool contract.
