"""Database-backed, read-only tools. Every query is parameterized and role-scoped."""

from typing import Any

from database import fetch_all, fetch_one
from pdf_utils import calculate_match_percentage, find_skill_position

from .contracts import AgentRunRequest
from .policy import Actor, AgentInputError, can_access_job


def _job(job_id: int, actor: Actor) -> dict[str, Any]:
    job = fetch_one(
        """
        SELECT j.id, j.title, j.skills, j.description, j.location, j.job_type,
               j.experience_required, j.status, j.hr_id, r.user_id AS owner_user_id
        FROM jobs j
        LEFT JOIN hr_recruiters r ON r.id = j.hr_id
        WHERE j.id = %s
        """,
        (job_id,),
    )
    if not job:
        raise AgentInputError("Job not found.")
    if not can_access_job(actor, job.get("owner_user_id"), shared=job.get("hr_id") is None):
        raise AgentInputError("This role is outside your recruiter workspace.")
    return job


def get_authorized_job(job_id: int, actor: Actor) -> dict[str, Any]:
    """Public guard used by the legacy agent endpoints too."""
    return _job(job_id, actor)


def job_brief(request: AgentRunRequest, actor: Actor) -> dict[str, Any]:
    job = _job(request.job_id, actor)
    return {
        "job": {
            "id": job["id"], "title": job["title"],
            "skills": [s.strip() for s in (job.get("skills") or "").split(",") if s.strip()],
            "description": (job.get("description") or "")[:12000],
            "location": job.get("location") or "", "job_type": job.get("job_type") or "",
            "experience_required": job.get("experience_required"), "status": job.get("status"),
        },
        "review_note": "Confirm each requirement with the hiring team before using it as a screening criterion.",
    }


def pipeline_summary(request: AgentRunRequest, actor: Actor) -> dict[str, Any]:
    _job(request.job_id, actor)
    rows = fetch_all(
        "SELECT status, COUNT(*) AS count FROM applications WHERE job_id = %s GROUP BY status ORDER BY status",
        (request.job_id,),
    )
    counts = {str(row["status"]): int(row["count"]) for row in rows}
    return {"job_id": request.job_id, "by_status": counts, "total_applications": sum(counts.values())}


def shortlist(request: AgentRunRequest, actor: Actor) -> dict[str, Any]:
    job = _job(request.job_id, actor)
    rows = fetch_all(
        """
        SELECT c.id, c.name, c.skills, c.experience, c.resume_filename, c.resume_text,
               a.id AS application_id, a.status AS application_status
        FROM applications a
        JOIN candidates c ON c.id = a.candidate_id
        WHERE a.job_id = %s AND COALESCE(c.status, 'active') = 'active'
        ORDER BY a.created_at DESC, a.id DESC
        """,
        (request.job_id,),
    )
    results = []
    for candidate in rows:
        resume = candidate.get("resume_text") or ""
        match = calculate_match_percentage(job.get("skills") or "", resume)
        evidence = []
        for skill in match["matched_skills"]:
            position = find_skill_position(skill, resume)
            if position >= 0:
                excerpt = " ".join(resume[max(0, position - 65):position + len(skill) + 100].split())
                evidence.append({"skill": skill, "excerpt": excerpt})
        results.append({
            "candidate_id": candidate["id"], "candidate_name": candidate["name"],
            "application_id": candidate["application_id"], "application_status": candidate["application_status"],
            "score": match["match_percentage"], "matched_skills": match["matched_skills"],
            "missing_skills": match["missing_skills"], "evidence": evidence,
            "resume_available": bool(resume),
            "interpretation": "Keyword overlap is a review aid, not a qualification or hiring decision.",
        })
    results.sort(key=lambda item: (-item["score"], str(item["candidate_name"]).casefold()))
    return {"job_id": job["id"], "job_title": job["title"], "applicant_count": len(results), "candidates": results}


def interview_guide(request: AgentRunRequest, actor: Actor) -> dict[str, Any]:
    job = _job(request.job_id, actor)
    skills = [s.strip() for s in (job.get("skills") or "").split(",") if s.strip()]
    if request.candidate_id is not None:
        application = fetch_one(
            "SELECT id FROM applications WHERE job_id = %s AND candidate_id = %s",
            (request.job_id, request.candidate_id),
        )
        if not application:
            raise AgentInputError("Candidate has not applied to this role.")
    competencies = skills[:6] + ["Role motivation", "Problem solving"]
    questions = [{
        "competency": skill,
        "question": f"Describe a project where you used {skill}. What did you personally contribute, and what was the result?",
        "follow_up": "What trade-off did you make, and how did you check the outcome?",
    } for skill in skills[:6]]
    questions.extend([
        {"competency": "Role motivation", "question": f"Which part of the {job['title']} role fits the work you want to do next?", "follow_up": "What would you want to learn in your first 90 days?"},
        {"competency": "Problem solving", "question": "Tell me about a difficult work problem you solved. How did you investigate it, and what changed?", "follow_up": "What would you do differently next time?"},
    ])
    return {
        "job_id": job["id"], "job_title": job["title"], "candidate_id": request.candidate_id,
        "questions": questions, "competencies": competencies,
        "scorecard": [{"score": i, "anchor": anchor} for i, anchor in enumerate([
            "", "No relevant example or explanation.", "Partial example; contribution or outcome is unclear.",
            "Relevant example with a clear contribution and credible result.",
            "Specific example with trade-offs and measurable impact.",
        ]) if i],
        "decision_owner": "Interviewer. The agent does not decide candidate outcomes.",
    }

