# Support Triage Command Center

Support Triage Command Center is a portfolio-ready support automation dashboard built with Next.js, TypeScript, and Tailwind CSS. It accepts customer support tickets, routes them through a server-side triage endpoint, and displays structured triage results for a support teammate to review.

The web app never calls Gemini directly and never stores Gemini API keys. The browser only calls the app's own `/api/triage` route. Gemini runs inside n8n.

## What The App Does

- Captures support tickets with customer, company, issue, priority clue, and message fields
- Validates ticket input before triage
- Sends tickets to `/api/triage`
- Uses mock triage when no n8n webhook URL is configured
- Forwards tickets to a published n8n workflow when `N8N_SUPPORT_TRIAGE_WEBHOOK_URL` is configured
- Displays summary, urgency, category, risk level, suggested assignee, next action, internal note, and customer reply draft
- Shows workflow states for mock mode, n8n connected, workflow running, triage completed, and workflow error

## How The n8n Workflow Works

The published n8n workflow receives a POST request from the Next.js API route:

```text
Next.js ticket form
-> /api/triage
-> n8n webhook
-> Gemini analysis inside n8n
-> normalized JSON response
-> dashboard review panel
```

The workflow shape is:

- Webhook node: `POST /support-ticket-triage`
- HTTP Request node: calls Gemini with the support ticket payload
- Code node: parses and normalizes Gemini's JSON output
- Respond to Webhook node: returns clean JSON to the app

Gemini is used only by n8n. The app receives the final structured JSON and does not need any Gemini credential.

## Environment Variables

Create a local `.env.local` file from the example:

```bash
N8N_SUPPORT_TRIAGE_WEBHOOK_URL=
```

Set it to the production n8n webhook URL when you want connected mode:

```bash
N8N_SUPPORT_TRIAGE_WEBHOOK_URL=https://your-n8n-domain/webhook/support-ticket-triage
```

Do not commit `.env.local`. It is ignored by git. Only `.env.example` should be committed.

## Run Locally

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Test Mock Mode

To test without n8n:

1. Leave `N8N_SUPPORT_TRIAGE_WEBHOOK_URL` empty or remove `.env.local`.
2. Start the app with `npm run dev`.
3. Open the dashboard.
4. Submit the sample ticket.
5. Confirm the UI shows `Mock mode` and returns a simulated triage result.

Mock mode is handled by `/api/triage`, so the frontend flow stays the same as connected mode.

## Test n8n Connected Mode

To test with n8n:

1. Add the published n8n production webhook URL to `.env.local`.
2. Restart the Next.js dev server.
3. Open the dashboard.
4. Confirm the UI shows `n8n connected`.
5. Submit a support ticket.
6. Confirm the UI shows `Workflow running`, then `Triage completed`.
7. Check the returned urgency, category, risk level, notes, and reply draft.

If the n8n workflow errors or times out, the UI shows a friendly workflow error and leaves the ticket form ready to retry.

## API Contract

The app posts this payload to `/api/triage`:

```json
{
  "customer_name": "Nina Cruz",
  "customer_email": "nina@brightpathrecruiting.com",
  "company": "BrightPath Recruiting",
  "issue_type": "Follow-up automation",
  "priority_clue": "High urgency",
  "message": "We are losing candidate follow-ups because everything is tracked manually in spreadsheets."
}
```

The expected normalized triage result is:

```json
{
  "summary": "Brief ticket summary",
  "urgency": "High",
  "category": "Workflow automation",
  "risk_level": "Medium",
  "suggested_assignee": "Support automation specialist",
  "next_action": "Review the workflow and propose next steps.",
  "internal_note": "Internal routing note for the team.",
  "customer_reply_draft": "Friendly customer-facing reply draft."
}
```

Allowed urgency values: `Low`, `Medium`, `High`, `Critical`.

Allowed risk values: `Low`, `Medium`, `High`.

## Deploy To Vercel

This project is ready for Vercel deployment, but deployment is not performed from this repo automatically.

When deploying:

1. Import the repo into Vercel.
2. Add `N8N_SUPPORT_TRIAGE_WEBHOOK_URL` in Vercel Project Settings -> Environment Variables.
3. Use the production n8n webhook URL, not the n8n test URL.
4. Keep Gemini credentials inside n8n only.
5. Deploy after `npm run lint` and `npm run build` pass locally.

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

- Ticket database for persistent queue history
- Slack alerts for critical or high-risk tickets
- HubSpot or Pipedrive integration for customer context
- Gmail draft creation from approved reply drafts
- Authentication and team workspaces
