---
titulo: "SGI: finance, in-house NF-e and bank reconciliation"
cliente: "Copel (printing and textile manufacturer)"
periodo: "Dec 2025 to Nov 2026"
status: "producao"
revisao_pedro: pendente
stack: ["React", "TypeScript", "Ant Design", "Supabase", "Postgres", "Deno", "Edge Functions", "NF-e", "Brasil NFe", "Asaas", "Base ERP", "OAuth 2.0", "Vitest", "GitHub Actions"]
evidencias: ["sgi-v1-0-0", "sgi-modulos-v2-antd", "sgi-financeiro-v2", "sgi-nfe-brasil-nfe", "sgi-cobranca-asaas-base-erp", "sgi-conta-azul-oauth-outbox", "sgi-conciliacao-c6", "sgi-integracao-bancaria-homologada", "sgi-estoque-ledger", "sgi-ci-qualidade", "sgi-modo-tablet", "sgi-central-atendimento"]
familias: ["A", "C", "D"]
resumo: "A factory's own ERP: v1.0.0 three weeks after the first commit, in-house NF-e with more than 20 Edge Functions, C6 statement reconciliation and inventory with a single-entry ledger, in production."
---

**In one line:** I built and maintain the SGI, Copel's ERP: first tagged version on Dec 31, 2025, three weeks after the first commit; NF-e (Brazilian e-invoice) issued inside the system, with more than 20 integration Edge Functions written in Aug 2026; ten modules on v2.

## Context

The SGI is the management system of Copel (printing and textile manufacturer), Ailow's customer zero. The first commit is from Dec 11, 2025, from a Lovable template with navigation and a dashboard; v1.0.0 was tagged on Dec 31, 2025. From July 2026 the system was migrated module by module to v2, in Ant Design: seven modules migrated between Oct 9 and 20, 2026, which together with the earlier three make ten. I am the product owner; part of the code is written by AI subagents, one task at a time, and I review each one before the next.

## Problem

Three concrete points:

- Issue NF-e and bill inside the system itself, not in separate tools.
- Mark a receipt and check, on the spot, whether the credit actually exists on the bank statement.
- Misaligned inventory before a physical count: three parallel stocks, manual outflows competing with automatic write-off and no transformation of raw material into semi-finished goods.

## Constraints

- A system in production, used by operations: a wrong migration would fail in production (that nearly happened, below).
- Private repository; the public proof is the account and the history in the diary, not open code.
- Real financial data: the design avoids a background robot touching money.
- Bank API: the real response format is only known by reading the production statement, in read-only mode.

## Decisions and trade-offs

- **NF-e inside the SGI, through the Brasil NFe API**, with Deno Edge Functions on Supabase. Trades a dependency on an external tool for code of my own to maintain.
- **Reconciliation at the moment of receipt, with no background robot.** When an installment is marked as received through the C6 account, the system fetches the day's statement and looks for a credit with the same amount and date, with a one-day tolerance. The payer's name is left out of the match, because often the payer is a third party. With more than one candidate, the person chooses; if the bank does not respond, the write-off goes on as before. The cost: the check only happens when someone records the receipt.
- **Single-entry ledger in inventory.** The diagnosis showed that the technical ledger was sound (each product's balance matched the sum of its movements) and that the problem was in the operating model. The migration that closes direct posting to the table was only applied after I checked the 10 database functions that write to inventory. Declared cost: anyone using the old manual posting gets a permission error until the new front end is published.
- **Cut an integration that did not pay for itself.** Conta Azul was integrated with OAuth 2.0 (Jul 3, 2026) and an outbox queue (September 2026) and cut in release 2.425.2, on Oct 20, 2026. By my account, the SGI started to run on its own, without depending on the external system.
- **Billing through Asaas and tax issuing through Base ERP** (commits of Jul 27, 2026).

## Architecture

React with Ant Design on the front end, Postgres on Supabase with the inventory rules in the database (functions that write to the ledger), and Deno Edge Functions for everything that talks to the outside world: Brasil NFe, Asaas, Base ERP and the bank API. Reconciliation is a one-off query triggered by the receipt screen, and the statement reader is covered by a test with an anonymized fixture. CI on GitHub Actions with a lock that prevents an increase in lint and type errors (Sep 30, 2026).

## What broke and how I fixed it

- **The bank statement was not in the format I assumed.** Before wiring up the screen, I read the real production statement, read-only: the amount comes without a sign and the direction is in a separate field. With the reader as I had designed it, a phone top-up and a paid bank slip would have come in as money received. I fixed the reader based on that statement, anonymized, and pinned the case in a test.
- **A state race on the reconciliation screen**, coming from the original plan, was caught in the review of each subagent task, before the next one.
- **The service desk (official WhatsApp and Instagram, via Chatwoot)**: the last session's security gate found and fixed one blocker, attachment URLs without a scheme check. The module is still in validation: the period running in parallel with the current WhatsApp is missing.
- **A migration that would have failed in production.** When applying tablet mode to four modules, a migration that recreates the list of allowed modules did not include a module that already had permission. I caught it before applying and fixed it; before the commit I also saved a backup of the working tree in a local ref.
- **The Conta Azul integration** was built and then cut (above): the record covers the code, not a measured result.

## Result

- v1.0.0 on Dec 31, 2025, three weeks after the first commit.
- In-house NF-e: more than 20 integration Edge Functions, in Aug 2026; issuing is in use.
- Ten modules on v2 (seven between Oct 9 and 20, 2026).
- Inventory: 10 database functions that write to inventory checked before closing direct posting (Nov 24, 2026).
- Direct bank integration: approval completed on Nov 19, 2026, by my account; automatic reconciliation is still in validation.
- Finance v2 in production; usage indicator: {{PREENCHER: Finance v2 usage indicator (feed #61 records the code, not the usage)}}

## Stack

React, TypeScript, Ant Design, Supabase, Postgres, Deno, Edge Functions, NF-e (Brasil NFe), Asaas, Base ERP, OAuth 2.0, Vitest, GitHub Actions.
