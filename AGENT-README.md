# HireMind agent guide

HireMind's recruiter copilot combines deterministic, auditable tools with optional role-only language-model analysis. The agent runtime is a workflow assistant, not an autonomous hiring decision-maker.

## Current agent tasks

The controlled runtime accepts one of four typed tasks at a time:

- `job_brief`: return role details and a reminder to confirm criteria with the hiring team.
- `pipeline_summary`: count applications by stage without returning applicant details.
- `shortlist`: compare active applicants' resume text with the role's listed skills and return evidence excerpts for a recruiter.
- `interview_guide`: prepare consistent questions and score anchors from the role's criteria.

The API validates the recruiter role and scopes each job to its owner or to an explicitly shared role. A candidate-specific interview guide is available only when the candidate applied to the selected role. The runtime has no write-capable tool. It does not update application status or select candidates.

## Audit and privacy

Every `/agent/run` request writes a persistent audit record with a generated run ID, actor ID and role, task, tool names, outcome and duration. It does not persist prompts, model output, resume excerpts, candidate names, email addresses or other profile details. Shortlist evidence is returned to the authorized recruiter for that request and is not copied into the audit table.

OpenAI analysis is a separate feature. The recruiter must opt in before only the job title, skills and description are sent to the configured model. Candidate data is excluded. The response should be reviewed against the original job description.

## API example

```http
POST /agent/run
Content-Type: application/json
Cookie: hiremind_session=<browser-managed session>

{"task":"pipeline_summary","job_id":42}
```

The response includes a `run_id`, `tools_used`, a trace explaining the data source and `human_review_required: true`. No browser or API client should hardcode a session value.

For tool definitions, access rules and extension guidance, see [`backend/agents/README.md`](backend/agents/README.md). Local startup and setup are in [`README.md`](README.md).
