# Voiceflow Data Collector — Project Specification

## 🧭 Context

We build and manage multiple **Voiceflow chatbots** for different clients.  
To demonstrate value and analyze performance, we need to **collect analytics data** from the Voiceflow API and, later, combine it with **custom events** (e.g., user clicks or chat bubble views).

Each client’s chat has approximately **500 users per month**, and the system must be **scalable**, **secure**, and **GDPR-compliant** for EU operations (Finland).

This phase focuses only on:
> Creating our own API endpoint to collect Voiceflow Analytics data on a scheduled basis using Vercel serverless functions.

Later phases will add:
- Database storage (Supabase, EU region)
- Custom event tracking
- Metabase dashboards for reporting

---

## 🧱 Stack Overview

| Component | Purpose | Notes |
|------------|----------|-------|
| **Vercel Serverless Functions** | Server-to-server API endpoints | Easy to deploy and scale automatically |
| **Voiceflow API (Usage v2)** | Source of chatbot usage data | Provides interactions, sessions, unique users, etc. |
| **Environment Variables** | Secrets for API keys and configuration | `VF_API_KEY`, `VF_PROJECT_IDS`, `VF_ENVIRONMENT_ID` |
| **(Later) Supabase (EU)** | Storage for analytics data | PostgreSQL + Row-Level Security |
| **(Later) Metabase** | Visualization and dashboards | Connects directly to Supabase via SQL |
| **(Later) Custom Client Tracker** | Track events like “bubble shown” or “link clicked” | Client-side JS collector |

All communication with Voiceflow’s API is **server-side** (no user data exposed).  
We use pseudonymous IDs and store data only in the **EU region**.

---

## 🗺️ High-Level Roadmap

### Phase 1 — Voiceflow API Collector (current)
- Set up Vercel serverless project.
- Secure environment variables.
- Create `/api/vf/usage` endpoint to fetch data from Voiceflow’s Analytics API.
- Create `/api/cron/vf-usage` endpoint to run automatically on a schedule.
- Return JSON data to verify successful pull.

### Phase 2 — Storage Layer
- Add Supabase (EU) database connection.
- Define tables: `vf_usage_daily` and `events`.
- Store fetched Voiceflow data on schedule.

### Phase 3 — Visualization
- Connect Metabase to Supabase.
- Build dashboards for usage, engagement, and conversions.
- Add multi-client filtering.

### Phase 4 — Custom Goals
- Add lightweight browser tracker to capture `bubble_shown`, `chat_open`, and `link_click` events.
- Extend API collector to receive and store these events.

### Phase 5 — Production Hardening
- Add authentication for endpoints.
- Enable logging and error monitoring.
- Implement GDPR retention rules and data exports.

---

## ⚙️ Step-by-Step: Phase 1 — Voiceflow API Collector

### 1. Project Initialization
- Create a new Vercel project or workspace.
- Initialize repository with a simple Node.js or TypeScript setup.
- Add a clear folder structure:
  - `/api/vf/usage` → handles manual data fetches.
  - `/api/cron/vf-usage` → scheduled job for periodic collection.
  - `vercel.json` → cron configuration and deployment metadata.

### 2. Environment Variables
Define environment variables in Vercel for:
- `VF_API_KEY` → Voiceflow API key (kept secret)
- `VF_PROJECT_IDS` → Comma-separated Voiceflow project IDs
- `VF_ENVIRONMENT_ID` → Voiceflow environment ID (e.g., production)
- `TZ` → `Europe/Helsinki` for correct scheduling

### 3. `/api/vf/usage` Endpoint
- Accept parameters for `projectId`, `environmentId`, `start`, and `end` timestamps.
- Make an authenticated call to the Voiceflow Analytics API.
- Return normalized JSON containing usage data (sessions, interactions, unique users).
- Include metadata like `queriedAt`, `projectId`, and `timeRange`.
- Handle HTTP errors gracefully and return informative error messages.

### 4. `/api/cron/vf-usage` Endpoint
- Runs automatically (scheduled via `vercel.json`).
- Loops through all project IDs defined in `VF_PROJECT_IDS`.
- Defines a 24-hour or daily time window.
- Calls the `/api/vf/usage` endpoint for each project.
- Collects responses into a combined JSON payload.
- Returns all collected results (no database persistence yet).

### 5. Scheduling
- Add a `vercel.json` file defining the cron schedule.
- Example schedule: hourly (`0 * * * *`) or daily at 03:00 local time (`0 3 * * *`).
- Ensure Vercel timezone is set via the `TZ` environment variable.

### 6. Testing
- Deploy to Vercel.
- Test manually by opening `/api/vf/usage` with query parameters.
- Verify valid JSON output from Voiceflow API.
- Trigger `/api/cron/vf-usage` manually to check multiple project collection.
- Inspect logs for correct date range and project IDs.

### 7. Hardening (MVP-level)
- Add a simple bearer token check for both endpoints.
- Validate all inputs (date formats, project IDs).
- Add minimal logging (timestamps, status codes, durations).
- Limit date ranges to protect against large API pulls.

---

## ✅ Expected Outcome

After this phase:
- The system can **securely fetch Voiceflow usage data** into your own API endpoint.
- Data can be triggered manually or automatically via cron.
- You’ll have a **foundation ready to connect to Supabase** for persistent storage.
- Everything runs **server-to-server**, with no PII and full GDPR compliance.

---

## 📦 Next Steps (after this phase)
- Add a Supabase connection and write fetched data to the database.
- Extend schema to include daily usage and event tracking.
- Integrate Metabase for real dashboards.
- Add client-side tracker for custom goals.

---

## 🧩 Key Principles
- **Simplicity first** — small, composable functions that can scale later.
- **Data ownership** — all analytics collected through your own API.
- **Privacy by design** — no user PII, all hosted in EU.
- **Observability** — logs, metrics, and clear event definitions.
- **Extensibility** — new clients or bots can be added via environment config, not code changes.

---

### End of Specification
