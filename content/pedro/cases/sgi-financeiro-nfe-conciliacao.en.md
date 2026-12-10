---
titulo: "SGI: the factory's own ERP, from NF-e to bank reconciliation and the query agent"
cliente: "Copel (printing and textile manufacturer)"
periodo: "Dec 2025 to Dec 2026"
status: "producao"
stack: ["React", "TypeScript", "Vite", "Ant Design", "Tailwind", "Radix", "TanStack Query", "Supabase", "Postgres", "Deno", "Edge Functions", "NF-e", "Brasil NFe", "Asaas", "Chatwoot", "OpenAI", "Playwright", "Vitest", "GitHub Actions"]
evidencias: ["sgi-v1-0-0", "sgi-modulos-v2-antd", "sgi-financeiro-v2", "sgi-nfe-brasil-nfe", "sgi-cobranca-asaas-base-erp", "sgi-conta-azul-oauth-outbox", "sgi-conciliacao-c6", "sgi-integracao-bancaria-homologada", "sgi-estoque-ledger", "sgi-ci-qualidade", "sgi-modo-tablet", "sgi-central-atendimento", "sgi-producao-textil-paridade-pcp", "sgi-etiqueta-expedicao", "agente-sgi-consulta-com-fonte", "sgi-repositorio-v2-630"]
familias: ["A", "C", "D"]
resumo: "A factory's own ERP: v1.0.0 three weeks after the first commit, in-house NF-e, C6 statement reconciliation, inventory ledger, tablet mode and a query agent; version 2.630.1 checked on Nov 27, 2026."
---

**Updated on Dec 10, 2026.** **In one line:** I built and maintain SGI, Copel's ERP: first tagged version on Dec 31, 2025, three weeks after the first commit; NF-e issued inside the system; 99 Deno Edge Functions, more than 600 migrations and 12 v2 modules in the inventory of version 2.630.1, dated Nov 27, 2026.

## Context

SGI is the management system of Copel (a printing and textile manufacturer), Ailow's customer zero. The first commit is from Dec 11, 2025, from a Lovable template with navigation and a dashboard; v1.0.0 was tagged on Dec 31, 2025, and the first idea of the system came from the process report of Nov 14, 2025 (see the [management case](/en/cases/gestao-aquisicao-relayout)). From July 2026 the system was migrated module by module to v2, in Ant Design: ten modules in October (seven of them between Oct 9 and 20, 2026) and 12 in the README inventory of Nov 27, 2026, plus the SGI Agent. I am the product owner; part of the code is written by AI subagents, one task at a time, and I review each one before the next.

The last state I checked in the repository is Nov 27, 2026; what happened after that is not in this case.

## Problem

Five concrete points, all coming from operations:

- Issue NF-e and bill inside the system itself, not in separate tools.
- Mark a payment as received and check, on the spot, that the credit really exists on the bank statement.
- Inventory out of line before a physical count: three stocks in parallel, manual issues competing with automatic write-offs, and no transformation of raw material into semi-finished goods.
- The person who plans production was still on the old module, and shipping and customer service needed tablet and phone screens.
- Customer service on two screens: WhatsApp and the commercial module.

## Constraints

- A system in production, used by operations: a wrong migration would fail in production (it almost happened, below).
- Private repository; the public proof is the account and the history in the diary, not open code.
- Real financial data: the design avoids a background robot touching money.
- The bank API: the real shape of the response is only known by reading the production statement, read-only.
- Two design systems coexist during the migration: a module's v1 must not change when it gets its v2.

## Decisions and trade-offs

- **NF-e inside SGI, through the Brasil NFe API**, with Deno Edge Functions on Supabase. It trades a dependency on an external tool for code I have to maintain: today there are 22 functions with the NF-e prefix.
- **Reconciliation at the moment of receipt, with no background robot.** When an installment is marked as received through the C6 account, the system fetches the day's statement and looks for a credit with the same amount and date, with a one-day tolerance. The payer's name is left out of the match, because often the payer is a third party. With more than one candidate, the person chooses; if the bank does not answer, the write-off goes ahead as before. The cost: the check only happens when someone records the receipt.
- **Single-door inventory ledger (Nov 24, 2026).** The diagnosis showed the technical ledger was intact and that the problem was the operating model. The migration that closes direct writes to the table was only applied after I checked the 10 database functions that write to inventory. Declared cost: anyone using the old manual entry gets a permission error until the new front end is published.
- **Tablet mode only where it is switched on (Nov 24 and 25, 2026).** Four v2 modules got the mobile guidelines (the screen does not scroll as a whole, Back never leaves the app, buttons of at least 48 px), and desktop and v1 stayed completely unchanged.
- **Parity before replacing the old module.** For Production Textile 2.0 I listed everything the old module did, brought over what was missing (search, order panel and stock demands) and wrote a task-by-task user guide, because the person who plans production would not read technical documentation.
- **A read-only query agent (Nov 25 and 26, 2026).** The SGI Agent answers with live Postgres data through typed query tools, with no SQL written by the model, and a verifier blocks any number that is not in the sources. I measured it with 107 questions checked by SQL: from 80.4% to 98.1% accuracy.
- **Customer Service 2.0 with Chatwoot as the channel engine.** The operator replies from inside SGI, with WhatsApp and Instagram through Meta's official API; the Chatwoot panel stays only as the engine.
- **Cut an integration that did not pay for itself.** Conta Azul was integrated with OAuth 2.0 (Jul 3, 2026) and an outbox queue (September 2026) and cut in release 2.425.2, on Oct 20, 2026.
- **Billing through Asaas and tax issuing through Base ERP** (commits of Jul 27, 2026).

## Architecture

Front end in React 18 with Vite 5 and TypeScript: Ant Design 6 with ProComponents in the v2 modules and Tailwind with Radix components (shadcn/ui style) in the others, TanStack Query for data, React Hook Form with Zod for forms. Postgres on Supabase with the inventory rules in the database (functions that write to the ledger), and Deno Edge Functions for everything that talks to the outside world: Brasil NFe, Asaas, the bank API, Chatwoot and the agent. Reconciliation is a one-off query fired by the receipt screen, and the statement reader is covered by a test with an anonymized fixture.

CI (GitHub Actions) runs lint with zero warnings, type checking, Vitest tests and a dedicated type check of the Edge Functions; a gate stops lint and type errors from growing (Sep 30, 2026). Tablet-mode browser tests use Playwright.

## What broke and how I fixed it

- **The bank statement did not have the shape I assumed.** Before wiring the screen, I read the real production statement, read-only: the amount comes with no sign and the direction is in a separate field. With the reader as I had designed it, a phone top-up and a paid bank slip would have counted as money received. I fixed the reader based on that statement, anonymized, and pinned the case in a test.
- **A state race on the reconciliation screen**, coming from the original plan, was caught in the review of each subagent task, before the next one.
- **A migration that would have failed in production.** When applying tablet mode to four modules, a migration that recreates the list of allowed modules left out a module that already had permission. I caught it before applying; and, because I mix sessions of two tools in the same directory, I saved a backup of the working tree to a local ref before the commit.
- **Security gate of Customer Service 2.0:** the last session found and fixed a blocker, attachment URLs with no scheme check.
- **Shipping label (Nov 27, 2026):** to fit 10 by 15 cm with a long name, 5 items and a note, the QR code shrank from 28 to 18 mm. The deploy of the NF-e function stalled because Docker was not responding; the NF-e change only takes effect after that deploy, and a failure when creating a bag sale remained unfixed, because without the error message I could not find the cause.
- **The Conta Azul integration** was built and then cut (above): the record covers the code, not a measured result.

## Result

- v1.0.0 on Dec 31, 2025, three weeks after the first commit.
- In-house NF-e: more than 20 integration Edge Functions, in August 2026; issuing is in use.
- Ten modules on v2 in October; 12 in the Nov 27, 2026 inventory, on version 2.630.1.
- Inventory: 10 database functions checked before closing direct writes (Nov 24, 2026).
- Tablet mode in 4 modules, with 140 unit tests passing at delivery and no screen yet opened on a real tablet.
- SGI Agent in production, with accuracy from 80.4% to 98.1% on 107 questions.
- Direct bank integration: certification completed on Nov 19, 2026, according to my account; automatic reconciliation is still under validation.
- Customer Service 2.0 (WhatsApp and Instagram) built on Nov 27, 2026 and under validation: the period running in parallel with the current WhatsApp is still missing.
- Financial v2 in production.

## Stack

React, TypeScript, Vite, Ant Design, Tailwind, Radix, TanStack Query, Supabase, Postgres, Deno, Edge Functions, NF-e (Brasil NFe), Asaas, Chatwoot, OpenAI, Playwright, Vitest, GitHub Actions.
