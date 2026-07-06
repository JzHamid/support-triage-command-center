# Support Triage Command Center - Agent Instructions

This is a portfolio project for Jazhem Hamid.

## Goal
Build a professional AI support ticket triage web app that connects to an n8n workflow.

## Stack
- Next.js App Router
- TypeScript
- Tailwind CSS
- n8n webhook integration
- Gemini through n8n

## Rules
- Work in phases.
- Do not add Supabase unless explicitly requested.
- Do not expose API keys.
- The web app should never call Gemini directly.
- Gemini should be called by n8n only.
- Use .env.example for webhook URLs.
- Keep the app professional and portfolio-ready.
- Add loading, empty, success, and error states.
- Run npm run build and npm run lint after edits.