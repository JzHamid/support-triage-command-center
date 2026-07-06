"use client";

import type { ChangeEvent, FormEvent } from "react";
import type { TicketFormValues, TriageMode, WorkflowStatus } from "@/lib/types";

const issueTypes = [
  "Account Access",
  "Billing",
  "Bug Report",
  "Feature Request",
  "Integrations",
  "Security",
  "General Support",
];

const priorityClues = [
  "General question",
  "Customer blocked",
  "VIP customer",
  "SLA risk",
  "Billing impact",
  "Security concern",
  "Production outage",
];

export type FieldErrors = Partial<Record<keyof TicketFormValues, string>>;

type TicketIntakeFormProps = {
  errors: FieldErrors;
  isSubmitting: boolean;
  mode: TriageMode;
  onChange: (values: TicketFormValues) => void;
  onLoadSample: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  values: TicketFormValues;
  workflowStatus: WorkflowStatus;
};

export function TicketIntakeForm({
  errors,
  isSubmitting,
  mode,
  onChange,
  onLoadSample,
  onSubmit,
  values,
  workflowStatus,
}: TicketIntakeFormProps) {
  const updateField =
    (field: keyof TicketFormValues) =>
    (
      event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    ) => {
      onChange({
        ...values,
        [field]: event.target.value,
      });
    };

  return (
    <section
      aria-labelledby="ticket-intake"
      className="rounded-lg border border-[#d7dfd8] bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 border-b border-[#e5ebe5] pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#68736d]">
            Intake
          </p>
          <h2 id="ticket-intake" className="mt-2 text-2xl font-semibold text-[#18201c]">
            New support ticket
          </h2>
        </div>
        <button
          className="w-fit rounded-md border border-[#c9d4cc] px-3 py-2 text-sm font-semibold text-[#29332e] transition hover:border-[#8aa394] hover:bg-[#f2f7f1] focus:outline-none focus:ring-2 focus:ring-[#5f8f76]"
          onClick={onLoadSample}
          type="button"
        >
          Fill sample
        </button>
      </div>

      <form className="mt-5 space-y-4" onSubmit={onSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            error={errors.customerName}
            label="Customer name"
            name="customerName"
          >
            <input
              className={fieldClass(Boolean(errors.customerName))}
              id="customerName"
              onChange={updateField("customerName")}
              placeholder="Maya Chen"
              type="text"
              value={values.customerName}
            />
          </Field>

          <Field
            error={errors.customerEmail}
            label="Customer email"
            name="customerEmail"
          >
            <input
              className={fieldClass(Boolean(errors.customerEmail))}
              id="customerEmail"
              onChange={updateField("customerEmail")}
              placeholder="maya@example.com"
              type="email"
              value={values.customerEmail}
            />
          </Field>
        </div>

        <Field error={errors.company} label="Company" name="company">
          <input
            className={fieldClass(Boolean(errors.company))}
            id="company"
            onChange={updateField("company")}
            placeholder="Northstar Health"
            type="text"
            value={values.company}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field error={errors.issueType} label="Issue type" name="issueType">
            <select
              className={fieldClass(Boolean(errors.issueType))}
              id="issueType"
              onChange={updateField("issueType")}
              value={values.issueType}
            >
              <option value="">Select issue type</option>
              {issueTypes.map((issueType) => (
                <option key={issueType} value={issueType}>
                  {issueType}
                </option>
              ))}
            </select>
          </Field>

          <Field
            error={errors.priorityClue}
            label="Priority clue"
            name="priorityClue"
          >
            <select
              className={fieldClass(Boolean(errors.priorityClue))}
              id="priorityClue"
              onChange={updateField("priorityClue")}
              value={values.priorityClue}
            >
              <option value="">Select priority clue</option>
              {priorityClues.map((priorityClue) => (
                <option key={priorityClue} value={priorityClue}>
                  {priorityClue}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field error={errors.message} label="Message" name="message">
          <textarea
            className={`${fieldClass(Boolean(errors.message))} min-h-40 resize-y`}
            id="message"
            onChange={updateField("message")}
            placeholder="Customer message..."
            value={values.message}
          />
        </Field>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
          <button
            className="inline-flex min-h-12 items-center justify-center rounded-md bg-[#17221d] px-5 text-sm font-semibold text-white transition hover:bg-[#25352d] focus:outline-none focus:ring-2 focus:ring-[#5f8f76] disabled:cursor-not-allowed disabled:bg-[#8a968f]"
            disabled={isSubmitting}
            type="submit"
          >
            {submitButtonText(isSubmitting, mode, workflowStatus)}
          </button>
          <p className="text-sm leading-6 text-[#68736d]">
            {mode === "n8n"
              ? "The browser calls /api/triage; Gemini keys stay inside n8n."
              : "No webhook is configured, so /api/triage uses the mock fallback."}
          </p>
        </div>
      </form>
    </section>
  );
}

function Field({
  children,
  error,
  label,
  name,
}: {
  children: React.ReactNode;
  error?: string;
  label: string;
  name: keyof TicketFormValues;
}) {
  return (
    <div>
      <label className="text-sm font-semibold text-[#29332e]" htmlFor={name}>
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <p className="mt-2 text-sm font-medium text-rose-700" id={`${name}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

function fieldClass(hasError: boolean) {
  return [
    "w-full rounded-md border bg-white px-3 py-3 text-sm text-[#202924] shadow-sm outline-none transition placeholder:text-[#9aa59e] focus:ring-2",
    hasError
      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
      : "border-[#cfd8d1] focus:border-[#5f8f76] focus:ring-[#dfece3]",
  ].join(" ");
}

function submitButtonText(
  isSubmitting: boolean,
  mode: TriageMode,
  workflowStatus: WorkflowStatus,
) {
  if (isSubmitting || workflowStatus === "running") {
    return "Workflow running...";
  }

  return mode === "n8n" ? "Run n8n triage" : "Run mock triage";
}
