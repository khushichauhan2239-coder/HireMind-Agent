# HireMind agent runtime

This package provides a bounded, auditable recruiter copilot. Its tools are read-only. It can summarize a role, summarize an application pipeline, produce an evidence-ranked applicant view, or draft an interview guide. It cannot change application status, deactivate users, send messages, or make hiring decisions.

## Runtime contract

- `POST /agent/run` accepts a typed task and a role ID. Candidate ID is optional and is used only to verify an interview guide is tied to an applicant for that role.
- Role and job ownership are checked before tool execution. Admins can inspect all roles; recruiters can inspect their roles and shared roles.
- SQL is parameterized. Applicant matching uses the existing whole-phrase skill matcher and returns source excerpts for human review.
- Each execution writes a minimal audit row. Audit records contain actor ID/role, task, tool names, outcome and duration. They do not store prompts, resume text, names, emails or results.
- Every response sets `human_review_required=true` and `decision_made=false`.
- OpenAI job analysis remains separate and requires explicit consent. Candidate profiles and resumes are not sent to that endpoint.

## Add a write tool safely

Do not add database mutation to this runtime. If a future workflow needs a write, use a separate endpoint with an explicit confirmation token, an idempotency key, a transaction, a before/after audit record and role-specific authorization. Keep the agent runtime read-only.

