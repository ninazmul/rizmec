# AI Copilot Setup (`/dashboard/ai`)

The AI Copilot is RIZMEC's built-in AI Project Manager & Growth Engine. It is
powered by Google Gemini and ships with four capabilities:

| Panel | What it does |
| --- | --- |
| **Project Manager** | Generates a data-grounded daily briefing (priorities, risks, opportunities) from the live CRM/pipeline snapshot. |
| **Lead Finder** | Uses Google Search grounding to research real target companies and import them as CRM leads. |
| **Outreach** | Drafts personalised cold emails per lead, then sends them via SMTP after you approve. |
| **Strategy Advisor** | A context-aware chat that advises on outbound, pricing, positioning and closing. |

Everything is opt-in per action and **nothing is sent externally until you
explicitly approve it**.

---

## 1. Get a Gemini API key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Create an API key (the free tier is enough to start).
3. Copy the key.

## 2. Configure environment variables

Add the following to `.env.local` (see `.env.example` for the full template):

```bash
# Required — enables every AI feature
GEMINI_API_KEY=your_gemini_api_key

# Optional — defaults to gemini-3.5-flash-lite
GEMINI_MODEL=gemini-3.5-flash-lite
```

> `GOOGLE_API_KEY` is also accepted as a fallback for `GEMINI_API_KEY`.

Restart the dev server after changing `.env.local`:

```bash
npm run dev
```

The status chip in the AI Copilot header turns green and shows the active model
once the key is detected. Until then the features render a friendly "not
configured" state and every action returns the same guidance.

### Sending outreach emails (SMTP)

The **Outreach** panel only *drafts* emails until you approve them. To actually
send, configure SMTP:

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

`EMAIL_USER` / `EMAIL_PASS` are accepted as fallbacks. For Gmail, generate an
[App Password](https://myaccount.google.com/apppasswords) — your normal password
will not work.

---

## 3. Access control

The AI Copilot is a **restricted module** (`ai` in `constants/permissions.ts`).
By default only `admin` and `super_admin` roles can reach `/dashboard/ai`:

- `super_admin` — full access.
- `admin` — full access (`all` actions).
- `moderator` — read-only (can view briefings/history, cannot draft or send).
- `worker` / `intern` — no access.

Permissions can be tuned per role from **Access Control → Roles**. Users without
read access are redirected to their profile page.

---

## 4. Data grounding & privacy

- Briefings, advisor replies and outreach drafts are grounded in real CRM data
  (leads, quotations, invoices) pulled at request time. The AI is instructed to
  **never invent metrics**.
- The Lead Finder only imports companies the model can ground in public search
  results and will not fabricate contact emails.
- AI-generated chat history is stored in the `AiChatMessage` collection;
  outreach drafts live in `AiOutreach`. Clear advisor history from the
  **Strategy Advisor** panel.

---

## 5. Unsubscribe compliance

Outreach emails include a one-click unsubscribe link pointing at
`/unsubscribe?email=…`. Confirming it tags the matching CRM lead as
`unsubscribed`, and the AI will skip that address in all future drafts and
sends.

---

## 6. Dashboard Assistant (global chat toggle)

A floating **Assistant** button sits bottom-right on **every** dashboard page for
`admin` and `super_admin` users. It is an autonomous agent, not just a chat box:
it can run real dashboard operations on command.

- **What it can do** — full CRUD on leads, clients, projects, quotations,
  invoices, services, products, team members, testimonials, mail campaigns and
  contact messages; plus workflows (convert a quotation to an invoice, email a
  quotation, mark an invoice paid, send a mail campaign, research prospects,
  draft/send outreach, generate the daily briefing, update company settings) and
  page navigation.
- **How it works** — Gemini function calling (`geminiTurn`). Each tool call is
  routed to the **real, permission-guarded server actions**, so RBAC and
  business logic (totals, invoice/quote numbers, notifications) always apply.
- **Autonomy** — the assistant executes immediately without an approval step
  (configured per deployment). Destructive `delete_*` tools only run when the
  user explicitly asks. The agent loop is bounded to 8 steps per message.
- **History** — stored in the `AiAssistantMessage` collection and shared across
  pages; clear it from the panel header.
- **Access** — requires `ai:create`, i.e. `admin`/`super_admin` only. `moderator`
  does not see the toggle.

### Tuning

- Model & key come from the same `GEMINI_API_KEY` / `GEMINI_MODEL` variables.
- Tools live in `lib/ai/assistant/tools.ts`; the system prompt and loop live in
  `lib/ai/assistant/agent.ts`. Add a tool by registering its declaration + a
  `run()` that calls a server action.
- **Free-tier note**: function calling plus multi-step loops consume quota
  quickly. If you see `429 RESOURCE_EXHAUSTED`, enable billing or use a paid key.

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "AI is not configured" everywhere | `GEMINI_API_KEY` is missing or the server wasn't restarted. |
| Briefing returns "Could not parse the briefing response" | The model returned malformed JSON — retry; lower `temperature` if it persists. |
| Outreach says "SMTP is not configured" | Set `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS`. |
| Request blocked by safety filters | Rephrase the prompt; Gemini's safety filters rejected it. |
| Lead Finder returns no prospects | Broaden the industry/region/keywords criteria. |

---

## Related files

- `lib/ai/gemini.ts` — dependency-free Gemini REST client (grounding + JSON + function calling).
- `lib/ai/types.ts` — shared DTOs for all AI features.
- `lib/ai/assistant/tools.ts` — dashboard assistant tool registry (CRUD + workflows).
- `lib/ai/assistant/agent.ts` — the assistant's bounded tool-calling loop + system prompt.
- `lib/actions/ai.actions.ts` — server actions (briefing, advisor, lead finder, outreach, unsubscribe).
- `lib/actions/assistant.actions.ts` — dashboard assistant server actions (ask, history, clear).
- `app/dashboard/components/AssistantToggle.tsx` — the global floating chat widget.
- `app/dashboard/ai/` — the Copilot UI and its four panels.
