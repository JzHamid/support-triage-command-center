import type { TriageMode, WorkflowStatus } from "@/lib/types";

type IntegrationStatusCardsProps = {
  mode: TriageMode;
  workflowStatus: WorkflowStatus;
};

export function IntegrationStatusCards({
  mode,
  workflowStatus,
}: IntegrationStatusCardsProps) {
  const integrationStatuses = [
    {
      label: "Web app",
      status: "Active",
      detail: "The dashboard posts tickets to its own /api/triage route.",
      tone: "border-emerald-200 bg-emerald-50 text-emerald-900",
      dot: "bg-emerald-500",
    },
    {
      label: "n8n webhook",
      status: mode === "n8n" ? "Connected" : "Mock mode",
      detail:
        mode === "n8n"
          ? "Server route forwards validated tickets to the published n8n webhook."
          : "No webhook URL is configured, so the server route uses mock triage.",
      tone:
        mode === "n8n"
          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : "border-amber-200 bg-amber-50 text-amber-900",
      dot: mode === "n8n" ? "bg-emerald-500" : "bg-amber-500",
    },
    {
      label: "Gemini analysis",
      status: mode === "n8n" ? "Inside n8n" : "Simulated",
      detail:
        mode === "n8n"
          ? "Gemini is called by n8n only; the web app never stores Gemini keys."
          : "Gemini is not called while mock fallback is active.",
      tone:
        mode === "n8n"
          ? "border-sky-200 bg-sky-50 text-sky-900"
          : "border-amber-200 bg-amber-50 text-amber-900",
      dot: mode === "n8n" ? "bg-sky-500" : "bg-amber-500",
    },
    {
      label: "Human review",
      status: workflowStatus === "running" ? "Waiting" : "Required",
      detail: "Reply drafts stay queued for a support teammate to review.",
      tone: "border-rose-200 bg-rose-50 text-rose-900",
      dot: "bg-rose-500",
    },
  ];

  return (
    <section aria-labelledby="integration-status" className="space-y-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#68736d]">
          Integration status
        </p>
        <h2 id="integration-status" className="mt-2 text-2xl font-semibold text-[#18201c]">
          Workflow operating mode
        </h2>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {integrationStatuses.map((item) => (
          <article
            className={`rounded-lg border p-4 shadow-sm ${item.tone}`}
            key={item.label}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-[#1f2723]">{item.label}</h3>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold">
                <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                {item.status}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-[#4c5a53]">{item.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
