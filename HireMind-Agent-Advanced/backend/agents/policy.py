"""Small explicit policy surface for the first-party recruiting agent."""

from dataclasses import dataclass


class AgentAccessError(Exception):
    """The actor is not allowed to use the recruiter agent."""


class AgentInputError(Exception):
    """A tool received an invalid or incompatible request."""


@dataclass(frozen=True)
class Actor:
    user_id: int
    role: str


READ_ONLY_TASKS = frozenset({"job_brief", "pipeline_summary", "shortlist", "interview_guide"})


def require_staff(actor: dict) -> Actor:
    role = actor.get("role")
    if role not in {"admin", "recruiter"}:
        raise AgentAccessError("Recruiter or administrator access is required.")
    return Actor(user_id=int(actor["id"]), role=role)


def can_access_job(actor: Actor, owner_user_id: int | None, *, shared: bool = False) -> bool:
    """Admins can review all roles; recruiters can review their own or shared roles."""
    return actor.role == "admin" or owner_user_id == actor.user_id or (shared and owner_user_id is None)


def is_read_only_task(task: str) -> bool:
    return task in READ_ONLY_TASKS

