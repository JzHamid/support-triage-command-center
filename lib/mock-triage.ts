import type {
  RiskLevel,
  TicketFormValues,
  TriageResult,
  UrgencyLevel,
} from "@/lib/types";

const criticalSignals = [
  "outage",
  "production down",
  "down for everyone",
  "security breach",
  "data loss",
  "cannot access",
  "p0",
  "critical",
  "urgent",
  "legal",
];

const highSignals = [
  "blocked",
  "vip",
  "sla",
  "escalation",
  "refund",
  "failed payment",
  "enterprise",
  "deadline",
  "angry",
  "churn",
];

const mediumSignals = [
  "bug",
  "slow",
  "confusing",
  "billing",
  "integration",
  "setup",
  "login",
  "cannot find",
];

function includesAny(input: string, signals: string[]) {
  return signals.some((signal) => input.includes(signal));
}

function resolveUrgency(input: string): UrgencyLevel {
  if (includesAny(input, criticalSignals)) {
    return "Critical";
  }

  if (includesAny(input, highSignals)) {
    return "High";
  }

  if (includesAny(input, mediumSignals)) {
    return "Medium";
  }

  return "Low";
}

function resolveCategory(issueType: string, input: string) {
  if (input.includes("security") || input.includes("breach")) {
    return "Security";
  }

  if (input.includes("invoice") || input.includes("billing") || input.includes("payment")) {
    return "Billing";
  }

  if (input.includes("api") || input.includes("integration") || input.includes("webhook")) {
    return "Integrations";
  }

  if (input.includes("login") || input.includes("password") || input.includes("access")) {
    return "Account Access";
  }

  return issueType || "General Support";
}

function resolveRisk(urgency: UrgencyLevel, input: string): RiskLevel {
  if (
    urgency === "Critical" ||
    includesAny(input, ["security", "breach", "data loss", "churn", "legal"])
  ) {
    return "High";
  }

  if (urgency === "High" || includesAny(input, ["sla", "refund", "vip", "blocked"])) {
    return "Medium";
  }

  return "Low";
}

function resolveAssignee(category: string, urgency: UrgencyLevel) {
  if (urgency === "Critical") {
    return "Support escalation lead";
  }

  const assignees: Record<string, string> = {
    "Account Access": "Identity support specialist",
    Billing: "Billing operations",
    Integrations: "Technical support engineer",
    Security: "Security response liaison",
  };

  return assignees[category] ?? "Customer success specialist";
}

function resolveNextAction(urgency: UrgencyLevel, category: string) {
  if (urgency === "Critical") {
    return "Open an escalation thread, confirm impact, and assign an owner within 15 minutes.";
  }

  if (urgency === "High") {
    return "Acknowledge the customer, collect missing context, and route to the suggested owner.";
  }

  if (category === "Billing") {
    return "Verify the account record and prepare a billing-safe response for review.";
  }

  return "Queue for standard support review and send the drafted acknowledgement after approval.";
}

export function createMockTriage(ticket: TicketFormValues): TriageResult {
  const combinedInput = [
    ticket.issueType,
    ticket.priorityClue,
    ticket.company,
    ticket.message,
  ]
    .join(" ")
    .toLowerCase();

  const urgency = resolveUrgency(combinedInput);
  const category = resolveCategory(ticket.issueType, combinedInput);
  const riskLevel = resolveRisk(urgency, combinedInput);
  const suggestedAssignee = resolveAssignee(category, urgency);

  return {
    summary: `${ticket.company || "The customer"} reports ${ticket.issueType.toLowerCase()} concerns that need ${urgency.toLowerCase()} priority review.`,
    urgency,
    category,
    suggestedAssignee,
    riskLevel,
    nextAction: resolveNextAction(urgency, category),
    internalNote: `Mock analysis only. Check account history, confirm customer impact, and review tone before sending a reply to ${ticket.customerName}.`,
    customerReplyDraft: `Hi ${ticket.customerName}, thanks for reaching out. We have received your message and are routing it to the right support owner. We will review the details and follow up with the next step shortly.`,
  };
}
