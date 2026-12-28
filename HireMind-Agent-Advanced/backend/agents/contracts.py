"""Versioned request and response contracts for the recruiting copilot."""

from typing import Any, Literal

from pydantic import BaseModel, Field


AgentTask = Literal["job_brief", "pipeline_summary", "shortlist", "interview_guide"]


class AgentRunRequest(BaseModel):
    task: AgentTask
    job_id: int = Field(gt=0)
    candidate_id: int | None = Field(default=None, gt=0)


class AgentTraceStep(BaseModel):
    tool: str
    source: str
    purpose: str


class AgentRunResponse(BaseModel):
    run_id: str
    task: AgentTask
    result: dict[str, Any]
    trace: list[AgentTraceStep]
    tools_used: list[str]
    mode: Literal["controlled-tool-runtime"] = "controlled-tool-runtime"
    human_review_required: bool = True
    decision_made: bool = False

