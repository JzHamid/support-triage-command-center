export type UrgencyLevel = "Low" | "Medium" | "High" | "Critical";

export type RiskLevel = "Low" | "Medium" | "High";

export type TicketStatus = "Mock triaged" | "n8n triaged" | "Queued for review";

export type TriageMode = "mock" | "n8n";

export type WorkflowStatus = "idle" | "checking" | "running" | "completed" | "error";

export type TicketFormValues = {
  customerName: string;
  customerEmail: string;
  company: string;
  issueType: string;
  priorityClue: string;
  message: string;
};

export type TriageResult = {
  summary: string;
  urgency: UrgencyLevel;
  category: string;
  suggestedAssignee: string;
  riskLevel: RiskLevel;
  nextAction: string;
  internalNote: string;
  customerReplyDraft: string;
};

export type SubmittedTicket = TicketFormValues & {
  id: string;
  createdAt: string;
  status: TicketStatus;
  triage: TriageResult;
};
