"use client";

import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { IntegrationStatusCards } from "@/components/integration-status-cards";
import { TicketIntakeForm, type FieldErrors } from "@/components/ticket-intake-form";
import { TicketQueue } from "@/components/ticket-queue";
import { TriageResultPanel } from "@/components/triage-result-panel";
import { WorkflowVisualization } from "@/components/workflow-visualization";
import {
  toTriageRequestPayload,
  toTriageResult,
  type TriageApiError,
  type TriageApiSuccess,
  type TriageRequestPayload,
  type TriageStatusResponse,
} from "@/lib/triage-contract";
import type {
  SubmittedTicket,
  TicketFormValues,
  TriageMode,
  TriageResult,
  WorkflowStatus,
} from "@/lib/types";

const emptyTicketForm: TicketFormValues = {
  customerName: "",
  customerEmail: "",
  company: "",
  issueType: "",
  priorityClue: "",
  message: "",
};

const sampleTicket: TicketFormValues = {
  customerName: "Maya Chen",
  customerEmail: "maya.chen@northstar.example",
  company: "Northstar Health",
  issueType: "Integrations",
  priorityClue: "SLA risk",
  message:
    "Our production webhook integration has been failing since this morning. Several enterprise users are blocked from syncing patient support notes, and our SLA window is at risk.",
};

export function SupportTriageCommandCenter() {
  const [formValues, setFormValues] = useState<TicketFormValues>(emptyTicketForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [tickets, setTickets] = useState<SubmittedTicket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<TriageResult | null>(null);
  const [triageMode, setTriageMode] = useState<TriageMode>("mock");
  const [workflowStatus, setWorkflowStatus] = useState<WorkflowStatus>("checking");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [friendlyError, setFriendlyError] = useState("");

  const selectedTicket = useMemo(
    () => tickets.find((ticket) => ticket.id === selectedTicketId) ?? null,
    [selectedTicketId, tickets],
  );

  useEffect(() => {
    let isMounted = true;

    async function loadTriageStatus() {
      try {
        const response = await fetch("/api/triage", {
          method: "GET",
          cache: "no-store",
        });
        const data = (await response.json()) as TriageStatusResponse;

        if (isMounted && data.ok) {
          setTriageMode(data.mode);
        }
      } catch {
        if (isMounted) {
          setTriageMode("mock");
        }
      } finally {
        if (isMounted) {
          setWorkflowStatus("idle");
        }
      }
    }

    loadTriageStatus();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccessMessage("");
    setFriendlyError("");

    const validationErrors = validateTicket(formValues);
    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    setWorkflowStatus("running");

    try {
      const response = await fetch("/api/triage", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(toTriageRequestPayload(formValues)),
      });
      const data = await parseTriageResponse(response);

      if (!data.ok) {
        if (data.fieldErrors) {
          setFieldErrors(mapApiFieldErrors(data.fieldErrors));
          setWorkflowStatus("idle");
        } else {
          setWorkflowStatus("error");
        }

        if (data.mode) {
          setTriageMode(data.mode);
        }

        setFriendlyError(data.error);
        return;
      }

      const triage = toTriageResult(data.triage);
      const submittedTicket: SubmittedTicket = {
        ...formValues,
        id: createTicketId(),
        createdAt: new Date().toISOString(),
        status: data.mode === "mock" ? "Mock triaged" : "n8n triaged",
        triage,
      };

      setTriageMode(data.mode);
      setTickets((currentTickets) => [submittedTicket, ...currentTickets]);
      setSelectedTicketId(submittedTicket.id);
      setCurrentResult(triage);
      setFormValues(emptyTicketForm);
      setWorkflowStatus("completed");
      setSuccessMessage(
        data.mode === "mock"
          ? "Mock mode complete. Ticket added to the review queue."
          : "Triage completed. n8n returned structured JSON for review.",
      );
    } catch {
      setWorkflowStatus("error");
      setFriendlyError(
        "Workflow error. The triage request did not finish cleanly. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSelectTicket(ticket: SubmittedTicket) {
    setSelectedTicketId(ticket.id);
    setCurrentResult(ticket.triage);
    setSuccessMessage("");
    setFriendlyError("");
    setWorkflowStatus("completed");
  }

  function handleFormChange(values: TicketFormValues) {
    setFormValues(values);
    setFieldErrors((currentErrors) => {
      const nextErrors = { ...currentErrors };

      for (const key of Object.keys(values) as Array<keyof TicketFormValues>) {
        if (values[key].trim()) {
          delete nextErrors[key];
        }
      }

      return nextErrors;
    });
  }

  return (
    <main className="min-h-screen bg-[#f5f7f2] text-[#1b211e]">
      <header className="border-b border-[#22332b] bg-[#101713] text-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-3">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#dfe9e1]">
              Portfolio automation dashboard
            </span>
            <span className={modeBadgeClass(triageMode, workflowStatus)}>
              {modeBadgeText(triageMode, workflowStatus)}
            </span>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
            <div>
              <h1 className="max-w-4xl text-4xl font-semibold leading-tight tracking-normal sm:text-5xl">
                Support Triage Command Center
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-[#cad8ce]">
                Route support tickets faster with AI-powered urgency scoring,
                summaries, and reply drafts.
              </p>
            </div>

            <div className="grid gap-3 rounded-lg border border-white/10 bg-white/5 p-4">
              <StatusLine label="Mode" value={statusLineMode(triageMode, workflowStatus)} />
              <StatusLine
                label="External calls"
                value={triageMode === "n8n" ? "Server route to n8n" : "Mock fallback"}
              />
              <StatusLine label="Gemini key" value="Stored in n8n only" />
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {successMessage ? (
          <div
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
            role="status"
          >
            {successMessage}
            {selectedTicket ? (
              <span className="font-normal"> Selected: {selectedTicket.customerName}.</span>
            ) : null}
          </div>
        ) : null}

        {friendlyError ? (
          <div
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
            role="alert"
          >
            {friendlyError}
          </div>
        ) : null}

        {Object.keys(fieldErrors).length > 0 ? (
          <div
            className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900"
            role="alert"
          >
            Please fix the highlighted fields before running triage.
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(360px,0.75fr)]">
          <TicketIntakeForm
            errors={fieldErrors}
            isSubmitting={isSubmitting}
            mode={triageMode}
            onChange={handleFormChange}
            onLoadSample={() => {
              setFormValues(sampleTicket);
              setFieldErrors({});
              setFriendlyError("");
              setSuccessMessage("");
              setWorkflowStatus("idle");
            }}
            onSubmit={handleSubmit}
            values={formValues}
            workflowStatus={workflowStatus}
          />
          <TriageResultPanel
            isLoading={isSubmitting}
            mode={triageMode}
            result={currentResult}
            workflowStatus={workflowStatus}
          />
        </div>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <IntegrationStatusCards mode={triageMode} workflowStatus={workflowStatus} />
          <WorkflowVisualization mode={triageMode} workflowStatus={workflowStatus} />
        </div>

        <TicketQueue
          onSelectTicket={handleSelectTicket}
          selectedTicketId={selectedTicketId}
          tickets={tickets}
        />
      </div>
    </main>
  );
}

function StatusLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3 last:border-b-0 last:pb-0">
      <span className="text-sm text-[#b8c8bd]">{label}</span>
      <span className="text-right text-sm font-semibold text-white">{value}</span>
    </div>
  );
}

function validateTicket(values: TicketFormValues) {
  const errors: FieldErrors = {};

  if (!values.customerName.trim()) {
    errors.customerName = "Enter the customer name.";
  }

  if (!values.customerEmail.trim()) {
    errors.customerEmail = "Enter the customer email.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.customerEmail)) {
    errors.customerEmail = "Enter a valid email address.";
  }

  if (!values.company.trim()) {
    errors.company = "Enter the company name.";
  }

  if (!values.issueType.trim()) {
    errors.issueType = "Select an issue type.";
  }

  if (!values.priorityClue.trim()) {
    errors.priorityClue = "Select a priority clue.";
  }

  if (!values.message.trim()) {
    errors.message = "Enter the support message.";
  } else if (values.message.trim().length < 20) {
    errors.message = "Add at least 20 characters of context.";
  }

  return errors;
}

function createTicketId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `ticket-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function parseTriageResponse(response: Response) {
  try {
    return (await response.json()) as TriageApiSuccess | TriageApiError;
  } catch {
    return {
      ok: false,
      error: response.ok
        ? "The triage workflow returned an unreadable response."
        : "Workflow error. The triage workflow did not finish cleanly. Please try again.",
    } satisfies TriageApiError;
  }
}

function mapApiFieldErrors(
  fieldErrors: Partial<Record<keyof TriageRequestPayload, string>>,
): FieldErrors {
  return {
    customerName: fieldErrors.customer_name,
    customerEmail: fieldErrors.customer_email,
    company: fieldErrors.company,
    issueType: fieldErrors.issue_type,
    priorityClue: fieldErrors.priority_clue,
    message: fieldErrors.message,
  };
}

function modeBadgeText(mode: TriageMode, workflowStatus: WorkflowStatus) {
  if (workflowStatus === "checking") {
    return "Checking workflow";
  }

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

function modeBadgeClass(mode: TriageMode, workflowStatus: WorkflowStatus) {
  const base =
    "rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]";

  if (workflowStatus === "error") {
    return `${base} border-rose-300/40 bg-rose-300/10 text-rose-100`;
  }

  if (workflowStatus === "running") {
    return `${base} border-sky-300/40 bg-sky-300/10 text-sky-100`;
  }

  if (workflowStatus === "completed") {
    return `${base} border-emerald-300/40 bg-emerald-300/10 text-emerald-100`;
  }

  return mode === "n8n"
    ? `${base} border-emerald-300/40 bg-emerald-300/10 text-emerald-100`
    : `${base} border-amber-300/30 bg-amber-300/10 text-amber-100`;
}

function statusLineMode(mode: TriageMode, workflowStatus: WorkflowStatus) {
  if (workflowStatus === "checking") {
    return "Checking";
  }

  if (workflowStatus === "running") {
    return "Workflow running";
  }

  if (workflowStatus === "error") {
    return "Retry available";
  }

  if (workflowStatus === "completed") {
    return "Triage completed";
  }

  return mode === "n8n" ? "n8n connected" : "Mock mode";
}
