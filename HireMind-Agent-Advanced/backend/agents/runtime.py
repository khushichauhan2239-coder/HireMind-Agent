"""Bounded task planner and tool runner; it has no write-capable tools."""

from datetime import datetime, timezone
import logging
import time
from uuid import uuid4

from .contracts import AgentRunRequest, AgentRunResponse, AgentTraceStep
from . import audit, tools
from .policy import AgentAccessError, AgentInputError, require_staff

logger = logging.getLogger("hiremind.agent")

TASKS = {
    "job_brief": (tools.job_brief, "jobs", "Summarize the selected role's stated criteria."),
    "pipeline_summary": (tools.pipeline_summary, "applications", "Count application stages without exposing applicant details."),
    "shortlist": (tools.shortlist, "applications+candidates", "Return explainable skill evidence for applicants to review."),
    "interview_guide": (tools.interview_guide, "jobs+applications", "Prepare consistent job-related interview questions."),
}


def execute_agent(request: AgentRunRequest, actor_data: dict) -> AgentRunResponse:
    actor = require_staff(actor_data)
    action, source, purpose = TASKS[request.task]
    run_id = str(uuid4())
    started = time.perf_counter()
    outcome = "success"
    try:
        result = action(request, actor)
    except AgentInputError:
        outcome = "rejected"
        raise
    except Exception:
        outcome = "error"
        raise
    finally:
        duration_ms = int((time.perf_counter() - started) * 1000)
        audit.record_run(
            run_id=run_id, actor_id=actor.user_id, role=actor.role, task=request.task,
            tools=[action.__name__], outcome=outcome, duration_ms=duration_ms,
        )
        logger.info("agent_run", extra={"run_id": run_id, "actor_id": actor.user_id,
                     "role": actor.role, "task": request.task, "outcome": outcome,
                     "duration_ms": duration_ms})
    return AgentRunResponse(
        run_id=run_id, task=request.task, result=result,
        trace=[AgentTraceStep(tool=action.__name__, source=source, purpose=purpose)],
        tools_used=[action.__name__],
    )

