"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { IntegrationStatusCards } from "@/components/integration-status-cards";
import { TicketIntakeForm, type FieldErrors } from "@/components/ticket-intake-form";
import { TicketQueue } from "@/components/ticket-queue";
import { TriageResultPanel } from "@/components/triage-result-panel";
import { WorkflowVisualization } from "@/components/workflow-visualization";
import { createMockTriage } from "@/lib/mock-triage";
import type { SubmittedTicket, TicketFormValues, TriageResult } from "@/lib/types";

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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [friendlyError, setFriendlyError] = useState("");

  const selectedTicket = useMemo(
    () => tickets.find((ticket) => ticket.id === selectedTicketId) ?? null,
    [selectedTicketId, tickets],
  );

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

    try {
      await delay(900);
      const triage = createMockTriage(formValues);
      const submittedTicket: SubmittedTicket = {
        ...formValues,
        id: createTicketId(),
        createdAt: new Date().toISOString(),
        status: "Mock triaged",
        triage,
      };

      setTickets((currentTickets) => [submittedTicket, ...currentTickets]);
      setSelectedTicketId(submittedTicket.id);
      setCurrentResult(triage);
      setFormValues(emptyTicketForm);
      setSuccessMessage("Mock triage complete. Ticket added to the review queue.");
    } catch {
      setFriendlyError(
        "Something unexpected happened while generating the mock triage. Please try again.",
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
            <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-amber-100">
              Phase 1 mock mode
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
              <StatusLine label="Mode" value="Simulated" />
              <StatusLine label="External calls" value="None in Phase 1" />
              <StatusLine label="Review gate" value="Human approval" />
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
            Please fix the highlighted fields before running the mock triage.
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(360px,0.75fr)]">
          <TicketIntakeForm
            errors={fieldErrors}
            isSubmitting={isSubmitting}
            onChange={handleFormChange}
            onLoadSample={() => {
              setFormValues(sampleTicket);
              setFieldErrors({});
              setFriendlyError("");
              setSuccessMessage("");
            }}
            onSubmit={handleSubmit}
            values={formValues}
          />
          <TriageResultPanel isLoading={isSubmitting} result={currentResult} />
        </div>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <IntegrationStatusCards />
          <WorkflowVisualization />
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

function delay(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}
