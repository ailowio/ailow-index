---
titulo: "AI agents in operation"
cliente: "Copel (printing and textile manufacturer)"
periodo: "May 2025 to Dec 2026"
status: "producao"
revisao_pedro: pendente
stack: ["n8n", "Telegram", "Supabase", "Deno", "OpenAI", "Postgres", "Evolution API", "Chatwoot", "RAG", "Python", "XGBoost", "Claude Code", "Cursor", "GitHub Actions"]
evidencias: ["agente-producao-telegram", "agente-resumo-diario-n8n", "agente-lina-whatsapp-rag", "agentes-administrativos-pcp-n8n", "agente-cotacionista-xgboost", "agente-sgi-consulta-com-fonte", "agentes-harness-publico", "agentes-orquestracao-subagentes"]
familias: ["A", "D"]
resumo: "n8n agents active since Jan 22, 2026 (Telegram) and Jul 3, 2026 (daily summary), and the SGI Agent: read-only queries where a number only comes out with a source. The SGI Agent eval has not been checked yet."
---

**In one line:** AI agents that work in a factory's routine, not in a demo: the Production Agent on Telegram has been active since Jan 22, 2026, the daily management summary since Jul 3, 2026, and the SGI Agent answers with database data, without making up SQL and without changing anything.

## Context

Copel's (printing and textile manufacturer) AI front began in 2025 with n8n automations and grew into agents that query the production database and the ERP. I work with Claude Code and Cursor in development and with subagents that review and execute tasks, always with the merge and the decision with me.

## Problem

Answer production and management questions where the team already is (Telegram, WhatsApp, the SGI itself), without the answer carrying a made-up number. The risk of a data agent is not getting the syntax wrong: it is delivering a plausible and false number.

## Constraints

- Read-only: the agent never changes the database.
- Each user sees only what their permission allows.
- A number only with a traceable source.
- The records I have cover the construction and state of the agents, not the volume of use (no "thousands of queries" without data).

## Decisions and trade-offs

- **n8n for routine agents.** The Production Agent queries the production database and answers on Telegram (Jan 22, 2026); the daily management summary comes from an endpoint served by a flow (Jul 3, 2026); a set of administrative and PCP agents was created between Sep 8 and Nov 7, 2025.
- **SGI Agent with its own architecture (Nov 25, 2026).** The screen sends the question and the login to an edge function, which builds the context, calls the OpenAI model with query tools and saves the conversation. The model does not write SQL: unforeseen questions go through a typed query, built by the server over a closed list of views. The numbers come from database functions that match the finance and dashboard screens, and a verifier blocks any answer with a number that is not in the sources.
- **Transparency in use:** the agent shows its steps while it works, lists the sources, has a stop button, collects feedback with correction and keeps per-user and per-company memory, with a confirmation card.
- **Per-user consumption** and registration and testing of the key in an integrations tab.
- **Model swap and vendor independence:** {{PREENCHER: how the SGI Agent swaps model or vendor (feed #91 only mentions OpenAI and the key tab)}}
- **Cost per query and plan B if the vendor goes down:** {{PREENCHER: cost per query and plan B of the SGI Agent (feed #91 records per-user consumption, with no values)}}
- **AI-generated code goes in reviewed.** An orchestrator launches one subagent per task, at most two at a time, and I review the diff before the merge. I published the harness I use (rules, checklists, templates and the /comecar onboarding command) in an open repository on Nov 26, 2026.

## Architecture

Two patterns. Routine agents: n8n flow, trigger (Telegram, WhatsApp, schedule), query to Postgres/Supabase, answer. SGI Agent: PWA, Deno edge function, query tools over closed views, number verifier, conversation and consumption log, all respecting the user's permission. LINA (2025) used RAG fed by Google Drive files, with separate specialists and tools: quoting, item conversion, sale notification, sending a price table and handoff to a person.

## What broke and how I fixed it

- **A code plan with a state race** (in the SGI reconciliation module): the review of each subagent task caught it before the next task started.
- **Review by reading does not replace the test.** In nine days of orchestrated deliveries (Nov 24 to Dec 2, 2026), several bugs only showed up in CI or in the other workstream's tests. Each PR only goes in with green CI, and parallel workstreams have a merge order agreed in advance.
- **SGI Agent eval.** The accuracy round was measured with its own set of questions, before and after, but I do not state the result until I check the eval: {{PREENCHER: SGI Agent eval result before and after the accuracy round (feed #91 says the numbers go in once the eval is checked)}}
- **Packaging quoting tool (XGBoost, Mar 2026):** it is a prototype, with no claim of production use. Model error: {{PREENCHER: model error in the benchmark report (feed #39 cites the benchmark, not the number)}}

## Result

- Production Agent on Telegram in production since Jan 22, 2026; query volume: {{PREENCHER: query volume per week (feed #33 records only the creation and that the flow remains active)}}
- Daily management summary active since Jul 3, 2026; delivery: {{PREENCHER: consecutive days delivered or who reads the summary (feed #54 records only the creation and that the flow remains active)}}
- LINA: about 14 flows created from May 21 to Jun 26, 2025 (construction; the record has no service volume).
- SGI Agent in validation: what I claim is the design, not the result.
- Engineering harness open since Nov 26, 2026; adoption: {{PREENCHER: adoption of the open repository (feed #97 has no number)}}

## Stack

n8n, Telegram, Supabase, Postgres, Deno (Edge Functions), OpenAI (LLM with query tools), RAG (LINA), Evolution API, Chatwoot, Python and XGBoost (quoting tool), Claude Code, Cursor, GitHub Actions.
