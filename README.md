# Support Triage Command Center

Support Triage Command Center is a professional portfolio project for demonstrating a support-ticket intake dashboard connected to an AI automation workflow.

The finished product will route support tickets from a Next.js app to an n8n webhook, use Gemini inside n8n to analyze the ticket, and return structured JSON for the support team to review.

## Phase 1: Mock Frontend MVP

Phase 1 is implemented as a polished local dashboard with simulated triage behavior.

- Ticket intake form for customer name, email, company, issue type, priority clue, and message
- Mock loading state that simulates an AI triage workflow
- Structured triage result with summary, urgency, category, risk, assignee, next action, internal note, and customer reply draft
- Ticket queue showing submitted tickets with urgency, status, and created time
- Workflow visualization for the planned Next.js to n8n to Gemini path
- Integration status cards that clearly mark n8n as planned and Gemini as simulated
- Empty, loading, success, validation, and friendly error states

No n8n calls, Gemini calls, authentication, Supabase, API keys, or environment variables are used in Phase 1.

## Planned n8n Integration

Phase 2 will add an `app/api/triage` route. The frontend will submit tickets to that route, and the route will forward validated payloads to an n8n webhook when configured.

The planned environment variable is:

```bash
N8N_SUPPORT_TRIAGE_WEBHOOK_URL=
```

If the webhook is not configured in Phase 2, the app will keep using the mock fallback. Gemini will only be called inside n8n, never directly from the web app.

## Run Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Quality Checks

Run linting:

```bash
npm run lint
```

Run a production build:

```bash
npm run build
```

## Future Improvements

- Add the Phase 2 `/api/triage` route and webhook forwarding
- Validate n8n responses before displaying them in the dashboard
- Add workflow health and fallback status badges
- Add README setup steps for the n8n workflow
- Add Vercel deployment notes and portfolio demo copy
