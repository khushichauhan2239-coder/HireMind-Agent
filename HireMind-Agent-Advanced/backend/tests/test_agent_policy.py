import unittest

from agents.policy import AgentAccessError, Actor, READ_ONLY_TASKS, can_access_job, is_read_only_task, require_staff
from agents.runtime import TASKS


class AgentPolicyTests(unittest.TestCase):
    def test_candidate_cannot_use_recruiter_agent(self):
        with self.assertRaises(AgentAccessError):
            require_staff({"id": 8, "role": "candidate"})

    def test_recruiter_can_access_owned_or_shared_job(self):
        actor = Actor(user_id=8, role="recruiter")
        self.assertTrue(can_access_job(actor, 8))
        self.assertTrue(can_access_job(actor, None, shared=True))
        self.assertFalse(can_access_job(actor, None, shared=False))
        self.assertFalse(can_access_job(actor, 9))

    def test_admin_can_access_any_job(self):
        self.assertTrue(can_access_job(Actor(user_id=1, role="admin"), 9))

    def test_registered_tasks_are_read_only(self):
        self.assertTrue(is_read_only_task("shortlist"))
        self.assertFalse(is_read_only_task("change_application_status"))
        self.assertEqual(set(TASKS), set(READ_ONLY_TASKS))


if __name__ == "__main__":
    unittest.main()
