const integrationStatuses = [
  {
    label: "Web app",
    status: "Active",
    detail: "Phase 1 interface is running locally.",
    tone: "border-emerald-200 bg-emerald-50 text-emerald-900",
    dot: "bg-emerald-500",
  },
  {
    label: "n8n webhook",
    status: "Planned",
    detail: "Webhook forwarding arrives in Phase 2.",
    tone: "border-sky-200 bg-sky-50 text-sky-900",
    dot: "bg-sky-500",
  },
  {
    label: "Gemini analysis",
    status: "Simulated",
    detail: "Current triage results are mock-generated.",
    tone: "border-amber-200 bg-amber-50 text-amber-900",
    dot: "bg-amber-500",
  },
  {
    label: "Human review",
    status: "Required",
    detail: "Reply drafts stay queued for review.",
    tone: "border-rose-200 bg-rose-50 text-rose-900",
    dot: "bg-rose-500",
  },
];

export function IntegrationStatusCards() {
  return (
    <section aria-labelledby="integration-status" className="space-y-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#68736d]">
          Integration status
        </p>
        <h2 id="integration-status" className="mt-2 text-2xl font-semibold text-[#18201c]">
          Phase 1 operating mode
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
