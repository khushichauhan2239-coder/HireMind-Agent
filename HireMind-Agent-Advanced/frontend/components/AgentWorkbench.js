import { useEffect, useState } from "react";
import { apiFetch } from "../lib/api";

const tasks = [
  ["job_brief", "Prepare role brief"],
  ["pipeline_summary", "Summarize pipeline"],
  ["shortlist", "Review applicant evidence"],
  ["interview_guide", "Draft interview guide"],
];

export default function AgentWorkbench({ jobs }) {
  const [jobId, setJobId] = useState("");
  const [task, setTask] = useState("job_brief");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!jobId && jobs.length) setJobId(String(jobs[0].id));
  }, [jobId, jobs]);

  async function run() {
    if (!jobId) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await apiFetch("/agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, job_id: Number(jobId) }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.detail || `Agent request failed (${response.status}).`);
      setResult(payload);
    } catch (requestError) {
      setError(requestError.message || "The agent request could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#10111a] p-5 text-slate-100 md:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-violet-300">Controlled agent runtime</p>
          <h2 className="mt-2 text-xl font-semibold">Run a scoped recruiting task</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">The agent reads role and application data, records a minimal audit event, and returns evidence for human review. It cannot change hiring outcomes.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <select aria-label="Agent role" value={jobId} onChange={(event) => setJobId(event.target.value)} className="rounded-lg border border-white/10 bg-[#080912] px-3 py-2.5 text-sm text-white">
            <option value="">Choose a role</option>
            {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
          </select>
          <select aria-label="Agent task" value={task} onChange={(event) => setTask(event.target.value)} className="rounded-lg border border-white/10 bg-[#080912] px-3 py-2.5 text-sm text-white">
            {tasks.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button onClick={run} disabled={!jobId || busy} className="rounded-lg bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">{busy ? "Running…" : "Run agent"}</button>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg border border-rose-400/20 bg-rose-950/40 p-3 text-sm text-rose-200">{error}</p>}
      {result && <div aria-live="polite" className="mt-5 rounded-xl border border-white/10 bg-[#080912] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>Run {result.run_id}</span><span>{result.tools_used?.join(", ")}</span>
        </div>
        <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words text-xs leading-5 text-slate-200">{JSON.stringify(result.result, null, 2)}</pre>
        <p className="mt-3 text-[11px] text-violet-200">Human review required. This agent does not make or apply hiring decisions.</p>
      </div>}
    </section>
  );
}
