import type { TriageMode, WorkflowStatus } from "@/lib/types";

type WorkflowVisualizationProps = {
  mode: TriageMode;
  workflowStatus: WorkflowStatus;
};

export function WorkflowVisualization({ mode, workflowStatus }: WorkflowVisualizationProps) {
  const workflowSteps = [
    {
      step: "01",
      title: "Ticket submitted",
      status: workflowStatus === "running" ? "Running" : "Ready",
    },
    {
      step: "02",
      title: "Sent to n8n webhook",
      status: mode === "n8n" ? "Connected" : "Mock fallback",
    },
    {
      step: "03",
      title: "Gemini analyzes ticket",
      status: mode === "n8n" ? "Inside n8n" : "Simulated",
    },
    {
      step: "04",
      title: "Structured JSON returned",
      status: workflowStepStatus(workflowStatus),
    },
    {
      step: "05",
      title: "Team reviews reply draft",
      status: "Required",
    },
  ];

  return (
    <section aria-labelledby="workflow-visualization" className="space-y-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#68736d]">
          Workflow
        </p>
        <h2 id="workflow-visualization" className="mt-2 text-2xl font-semibold text-[#18201c]">
          Automation path
        </h2>
      </div>

      <div className="rounded-lg border border-[#dbe2dc] bg-white p-4 shadow-sm">
        <ol className="grid gap-3 lg:grid-cols-5">
          {workflowSteps.map((item) => (
            <li
              className="relative rounded-md border border-[#e3e8e2] bg-[#fbfcf9] p-4"
              key={item.step}
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#17221d] text-sm font-semibold text-white">
                {item.step}
              </span>
              <h3 className="mt-4 min-h-12 text-sm font-semibold leading-6 text-[#202924]">
                {item.title}
              </h3>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#6c7971]">
                {item.status}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function workflowStepStatus(workflowStatus: WorkflowStatus) {
  if (workflowStatus === "running") {
    return "Workflow running";
  }

  if (workflowStatus === "completed") {
    return "Triage completed";
  }

  if (workflowStatus === "error") {
    return "Workflow error";
  }

  return "Ready";
}
