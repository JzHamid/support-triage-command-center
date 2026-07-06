import { NextResponse } from "next/server";
import { createMockTriage } from "@/lib/mock-triage";
import {
  normalizeApiTriageResult,
  toApiTriageResult,
  toTicketFormValues,
  validateTriageRequest,
  type TriageApiError,
  type TriageApiSuccess,
  type TriageRequestPayload,
  type TriageStatusResponse,
} from "@/lib/triage-contract";

const WEBHOOK_TIMEOUT_MS = 30000;

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json<TriageStatusResponse>({
    ok: true,
    mode: getWebhookUrl() ? "n8n" : "mock",
  });
}

export async function POST(request: Request) {
  const webhookUrl = getWebhookUrl();
  const mode = webhookUrl ? "n8n" : "mock";

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json<TriageApiError>(
      { ok: false, error: "Send a valid JSON ticket payload.", mode },
      { status: 400 },
    );
  }

  const validation = validateTriageRequest(body);

  if (!validation.ok) {
    return NextResponse.json<TriageApiError>(
      {
        ok: false,
        error: "Please check the highlighted ticket fields and try again.",
        fieldErrors: validation.fieldErrors,
        mode,
      },
      { status: 400 },
    );
  }

  if (!webhookUrl) {
    const mockResult = createMockTriage(toTicketFormValues(validation.payload));

    return NextResponse.json<TriageApiSuccess>({
      ok: true,
      mode: "mock",
      triage: toApiTriageResult(mockResult),
    });
  }

  try {
    const n8nResponse = await callN8nWorkflow(webhookUrl, validation.payload);

    return NextResponse.json<TriageApiSuccess>({
      ok: true,
      mode: "n8n",
      triage: normalizeApiTriageResult(n8nResponse, validation.payload),
    });
  } catch {
    console.error("Support triage workflow failed");

    return NextResponse.json<TriageApiError>(
      {
        ok: false,
        error:
          "Workflow error. The n8n triage workflow did not finish cleanly. Please try again.",
        mode: "n8n",
      },
      { status: 502 },
    );
  }
}

function getWebhookUrl() {
  return process.env.N8N_SUPPORT_TRIAGE_WEBHOOK_URL?.trim();
}

async function callN8nWorkflow(url: string, payload: TriageRequestPayload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: controller.signal,
    });

    const responseText = await response.text();

    if (!response.ok) {
      throw new Error(`n8n workflow returned HTTP ${response.status}`);
    }

    if (!responseText.trim()) {
      throw new Error("n8n workflow returned an empty response");
    }

    try {
      return JSON.parse(responseText) as unknown;
    } catch {
      throw new Error("n8n workflow returned invalid JSON");
    }
  } finally {
    clearTimeout(timeout);
  }
}
