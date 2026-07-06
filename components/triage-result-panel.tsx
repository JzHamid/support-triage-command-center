import type { TriageMode, TriageResult, WorkflowStatus } from "@/lib/types";

const urgencyTone: Record<TriageResult["urgency"], string> = {
  Low: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Medium: "border-amber-200 bg-amber-50 text-amber-800",
  High: "border-orange-200 bg-orange-50 text-orange-800",
  Critical: "border-rose-200 bg-rose-50 text-rose-800",
};

const riskTone: Record<TriageResult["riskLevel"], string> = {
  Low: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Medium: "border-amber-200 bg-amber-50 text-amber-800",
  High: "border-rose-200 bg-rose-50 text-rose-800",
};

type TriageResultPanelProps = {
  isLoading: boolean;
  mode: TriageMode;
  result: TriageResult | null;
  workflowStatus: WorkflowStatus;
};

export function TriageResultPanel({
  isLoading,
  mode,
  result,
  workflowStatus,
}: TriageResultPanelProps) {
  return (
    <section
      aria-labelledby="triage-result"
      className="rounded-lg border border-[#d7dfd8] bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 border-b border-[#e5ebe5] pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#68736d]">
            AI triage
          </p>
          <h2 id="triage-result" className="mt-2 text-2xl font-semibold text-[#18201c]">
            Analysis result
          </h2>
        </div>
        <span className={resultBadgeClass(mode, workflowStatus)}>
          {resultBadgeText(mode, workflowStatus)}
        </span>
      </div>

      {isLoading ? <LoadingState mode={mode} /> : null}

      {!isLoading && !result ? <EmptyResult mode={mode} /> : null}

      {!isLoading && result ? (
        <div className="space-y-5 pt-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a857e]">
              Summary
            </p>
            <p className="mt-2 text-base leading-7 text-[#27312c]">{result.summary}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Metric label="Urgency level">
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-sm font-semibold ${urgencyTone[result.urgency]}`}
              >
                {result.urgency}
              </span>
            </Metric>
            <Metric label="Risk level">
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-sm font-semibold ${riskTone[result.riskLevel]}`}
              >
                {result.riskLevel}
              </span>
            </Metric>
            <Metric label="Category">{result.category}</Metric>
            <Metric label="Suggested assignee">{result.suggestedAssignee}</Metric>
          </div>

          <ResultBlock label="Next action" value={result.nextAction} />
          <ResultBlock label="Internal note" value={result.internalNote} />
          <ResultBlock label="Customer reply draft" value={result.customerReplyDraft} />
        </div>
      ) : null}
    </section>
  );
}

function Metric({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-md border border-[#e3e8e2] bg-[#fbfcf9] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a857e]">
        {label}
      </p>
      <div className="mt-3 text-sm font-semibold leading-6 text-[#222b26]">{children}</div>
    </div>
  );
}

function ResultBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-[#e3e8e2] bg-[#fbfcf9] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a857e]">
        {label}
      </p>
      <p className="mt-3 text-sm leading-6 text-[#334039]">{value}</p>
    </div>
  );
}

function LoadingState({ mode }: { mode: TriageMode }) {
  return (
    <div className="space-y-4 pt-5" role="status" aria-live="polite">
      <div className="h-4 w-32 animate-pulse rounded bg-[#dfe7df]" />
      <div className="h-20 animate-pulse rounded-md bg-[#eef3ec]" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="h-24 animate-pulse rounded-md bg-[#eef3ec]" />
        <div className="h-24 animate-pulse rounded-md bg-[#eef3ec]" />
      </div>
      <span className="sr-only">
        {mode === "n8n" ? "n8n workflow running." : "Generating mock triage result."}
      </span>
    </div>
  );
}

function EmptyResult({ mode }: { mode: TriageMode }) {
  return (
    <div className="mt-5 rounded-md border border-dashed border-[#c9d4cc] bg-[#fbfcf9] p-6 text-center">
      <p className="text-sm font-semibold text-[#27312c]">No triage result yet</p>
      <p className="mt-2 text-sm leading-6 text-[#68736d]">
        {mode === "n8n"
          ? "Submit a ticket to run the n8n workflow and return structured JSON."
          : "Submit a ticket to generate a simulated urgency score, routing note, and reply draft."}
      </p>
    </div>
  );
}

function resultBadgeText(mode: TriageMode, workflowStatus: WorkflowStatus) {
  if (workflowStatus === "running") {
    return "Workflow running";
  }

  if (workflowStatus === "error") {
    return "Workflow error";
  }

  if (workflowStatus === "completed") {
    return "Triage completed";
  }

  return mode === "n8n" ? "n8n connected" : "Mock mode";
}

function resultBadgeClass(mode: TriageMode, workflowStatus: WorkflowStatus) {
  const base = "w-fit rounded-full border px-3 py-1 text-xs font-semibold";

  if (workflowStatus === "error") {
    return `${base} border-rose-200 bg-rose-50 text-rose-800`;
  }

  if (workflowStatus === "running") {
    return `${base} border-sky-200 bg-sky-50 text-sky-800`;
  }

  if (workflowStatus === "completed" || mode === "n8n") {
    return `${base} border-emerald-200 bg-emerald-50 text-emerald-800`;
  }

  return `${base} border-amber-200 bg-amber-50 text-amber-800`;
}
