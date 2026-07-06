import type { RiskLevel, TicketFormValues, TriageResult, UrgencyLevel } from "@/lib/types";

export type TriageRequestPayload = {
  customer_name: string;
  customer_email: string;
  company: string;
  issue_type: string;
  priority_clue: string;
  message: string;
};

export type ApiTriageResult = {
  summary: string;
  urgency: UrgencyLevel;
  category: string;
  risk_level: RiskLevel;
  suggested_assignee: string;
  next_action: string;
  internal_note: string;
  customer_reply_draft: string;
};

export type TriageApiSuccess = {
  ok: true;
  mode: "mock" | "n8n";
  triage: ApiTriageResult;
};

export type TriageApiError = {
  ok: false;
  error: string;
  fieldErrors?: Partial<Record<keyof TriageRequestPayload, string>>;
  mode?: "mock" | "n8n";
};

export type TriageStatusResponse = {
  ok: true;
  mode: "mock" | "n8n";
};

const urgencyLevels: UrgencyLevel[] = ["Low", "Medium", "High", "Critical"];
const riskLevels: RiskLevel[] = ["Low", "Medium", "High"];

export function toTriageRequestPayload(values: TicketFormValues): TriageRequestPayload {
  return {
    customer_name: values.customerName.trim(),
    customer_email: values.customerEmail.trim(),
    company: values.company.trim(),
    issue_type: values.issueType.trim(),
    priority_clue: values.priorityClue.trim(),
    message: values.message.trim(),
  };
}

export function toTicketFormValues(payload: TriageRequestPayload): TicketFormValues {
  return {
    customerName: payload.customer_name,
    customerEmail: payload.customer_email,
    company: payload.company,
    issueType: payload.issue_type,
    priorityClue: payload.priority_clue,
    message: payload.message,
  };
}

export function toApiTriageResult(result: TriageResult): ApiTriageResult {
  return {
    summary: result.summary,
    urgency: result.urgency,
    category: result.category,
    risk_level: result.riskLevel,
    suggested_assignee: result.suggestedAssignee,
    next_action: result.nextAction,
    internal_note: result.internalNote,
    customer_reply_draft: result.customerReplyDraft,
  };
}

export function toTriageResult(result: ApiTriageResult): TriageResult {
  return {
    summary: result.summary,
    urgency: result.urgency,
    category: result.category,
    riskLevel: result.risk_level,
    suggestedAssignee: result.suggested_assignee,
    nextAction: result.next_action,
    internalNote: result.internal_note,
    customerReplyDraft: result.customer_reply_draft,
  };
}

export function validateTriageRequest(input: unknown):
  | { ok: true; payload: TriageRequestPayload }
  | {
      ok: false;
      fieldErrors: Partial<Record<keyof TriageRequestPayload, string>>;
    } {
  const record = isRecord(input) ? input : {};
  const payload: TriageRequestPayload = {
    customer_name: getString(record.customer_name),
    customer_email: getString(record.customer_email),
    company: getString(record.company),
    issue_type: getString(record.issue_type),
    priority_clue: getString(record.priority_clue),
    message: getString(record.message),
  };
  const fieldErrors: Partial<Record<keyof TriageRequestPayload, string>> = {};

  if (!payload.customer_name) {
    fieldErrors.customer_name = "Enter the customer name.";
  }

  if (!payload.customer_email) {
    fieldErrors.customer_email = "Enter the customer email.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.customer_email)) {
    fieldErrors.customer_email = "Enter a valid email address.";
  }

  if (!payload.company) {
    fieldErrors.company = "Enter the company name.";
  }

  if (!payload.issue_type) {
    fieldErrors.issue_type = "Select an issue type.";
  }

  if (!payload.priority_clue) {
    fieldErrors.priority_clue = "Select a priority clue.";
  }

  if (!payload.message) {
    fieldErrors.message = "Enter the support message.";
  } else if (payload.message.length < 20) {
    fieldErrors.message = "Add at least 20 characters of context.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  return { ok: true, payload };
}

export function normalizeApiTriageResult(
  input: unknown,
  payload: TriageRequestPayload,
): ApiTriageResult {
  const record = pickResponseRecord(input);
  const customerName = payload.customer_name || "there";
  const company = payload.company || "The customer";
  const issueType = payload.issue_type || "General Support";

  return {
    summary: getString(record.summary) || `${company} needs help with ${issueType}.`,
    urgency: normalizeEnum(record.urgency, urgencyLevels, "Medium"),
    category: getString(record.category) || issueType,
    risk_level: normalizeEnum(record.risk_level, riskLevels, "Medium"),
    suggested_assignee: getString(record.suggested_assignee) || "Support team",
    next_action:
      getString(record.next_action) ||
      "Review the ticket details and route it to the right support owner.",
    internal_note:
      getString(record.internal_note) ||
      "Review the account context and confirm the customer impact before replying.",
    customer_reply_draft:
      getString(record.customer_reply_draft) ||
      `Hi ${customerName}, thanks for reaching out. We received your message and will review the details before following up with the next step.`,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeEnum<T extends string>(value: unknown, allowed: T[], fallback: T) {
  const candidate = getString(value).toLowerCase();
  return allowed.find((item) => item.toLowerCase() === candidate) ?? fallback;
}

function pickResponseRecord(input: unknown): Record<string, unknown> {
  if (Array.isArray(input) && isRecord(input[0])) {
    return input[0];
  }

  if (isRecord(input) && isRecord(input.triage)) {
    return input.triage;
  }

  if (isRecord(input)) {
    return input;
  }

  return {};
}
