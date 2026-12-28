"""Persistent minimal audit records for agent executions."""

import json

from database import execute


def record_run(*, run_id: str, actor_id: int, role: str, task: str, tools: list[str],
               outcome: str, duration_ms: int) -> None:
    # Deliberately excludes prompts, resume text, names, email addresses, and tool output.
    execute(
        """
        INSERT INTO agent_run_audits
            (run_id, actor_user_id, actor_role, task, tools, outcome, duration_ms)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        """,
        (run_id, actor_id, role, task, json.dumps(tools), outcome, duration_ms),
    )
