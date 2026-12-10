---
nome: "Pedro Fernandes"
headline: "Product builder: I take software and AI from idea to production in industry and commerce"
localizacao: "Fortaleza-CE"
linkedin: "https://www.linkedin.com/in/pedro-fernand/"
email: "pedrovictorfer@gmail.com"
site: "https://pedro.ailow.com.br"
---

## Summary

Founder of Ailow (Oct 2025–present) and managing partner of Copel, my family's company, since 2015. I take software and AI products from idea to production in industry and commerce: Ailow Cloud, a multi-company SaaS for store owners, with v1.0.0 in production on Nov 13, 2026; Ailow Pulse, which counts machine production, with machine-card p95 cut from 400–480 ms to 155–222 ms; and SGI, the factory's in-house ERP, with its own NF-e (Brazilian e-invoice). For each project I tell the problem, what I did and what broke along the way. I am looking for Forward Deployed Engineer and AI Solutions, Industrial IoT, automation and applied AI, and ERP product roles. English: upper-intermediate.

## Skills

### Product and software

Software development · TypeScript · JavaScript · Node.js (Fastify) · React and Ant Design · APIs with an OpenAPI contract · E2E and load testing (Playwright, k6) · CI/CD with GitHub Actions

### Data and infrastructure

PostgreSQL with RLS · Supabase and Edge Functions · Linux · Docker and Docker Swarm · Virtual server (VPS) and Traefik

### Industrial IoT

Industrial IoT · MQTT (Mosquitto) · ESP32 and FreeRTOS · Python

### AI and automation

AI solutions · AI agents with n8n · LLM and RAG · Process automation · Claude Code and Cursor with subagents

### Process, management and business

BPMN · Process mapping · Pricing · Cost management · Commercial management · ERP, NF-e and bank reconciliation · Customer-facing deployment · Agile management with OKR

## Experience

### Founder, Ailow, Oct 2025–present

- **Problem:** take a SaaS off paper with a customer who is not technical and keep it evolving at the pace of his requests. **What I did:** discovery with the pilot intimate apparel store (about 111 minutes of recorded conversation and a store visit on Oct 29, 2026), PRD, a Fastify API with RLS per company, security CI and pipeline deploys with human approval. **Result:** Ailow Cloud v1.0.0 in production on Nov 13, 2026; then five releases (v1.9.0 to v1.13.0) in nine days, with 138 E2E scenarios green in CI. ([case](/en/cases/ailow-cloud-saas))
- **Problem:** the p95 of Pulse's machine cards was at 400–480 ms, above the target. **What I did:** without touching the target, the worker started keeping a read model of the cards and, after that, the output data started arriving ready on the card, with a new measurement after each change. **Result:** p95 of 155–222 ms. ([case](/en/cases/pulse-iot-industrial))
- **Problem:** undercounting and boot loops on the ESP32 gateway after days on the factory floor, which the bench test did not catch. **What I did:** compared the previous code with the new one, reviewed the firmware and flashed v1.9 to both gateways on Nov 18, 2026. **Result:** field validation since Nov 19, 2026, still in progress. ([case](/en/cases/pulse-iot-industrial))
- **Problem:** rebuild Pulse as a product of its own, multi-company, after an eight-loom MVP taken apart on Aug 28, 2026. **What I did:** a specification with the decisions closed, a 20-session plan, a database with forced RLS, a live floor plan and rounds guided by factory use. **Result:** v1.0.0 about 15 hours after the first commit of the new repository, v1.2.2 in production and 27 machines registered with a sensor on Dec 1, 2026. ([case](/en/cases/pulse-iot-industrial))
- **Problem:** bring AI into the factory routine without the model inventing numbers. **What I did:** a Production Agent on Telegram and a daily management summary in n8n; a read-only SGI Agent, where the model does not write SQL and every number comes with a source. **Result:** Telegram agent active since Jan 22, 2026 and daily summary since Jul 3, 2026; SGI Agent in validation. ([case](/en/cases/agentes-ia-operacao))
- **Problem:** AI-generated code going in without review. **What I did:** published the engineering harness I use (rules, checklists, templates and onboarding) and work with an orchestrator of at most two subagents at a time; each task is a PR with green CI and I review the diff. **Result:** open repository since Nov 26, 2026, with the merge always with me. ([case](/en/cases/agentes-ia-operacao))

### Managing Partner, Copel (printing and textile manufacturer, family company), 2015–present

- **Problem:** issue NF-e and bill inside the system itself, not in separate tools. **What I did:** built SGI, the factory ERP: NF-e through Brasil NFe with Edge Functions in Deno on Supabase, billing through Asaas and migration to v2 module by module, in Ant Design. **Result:** v1.0.0 on Dec 31, 2025, three weeks after the first commit; in-house NF-e with more than 20 Edge Functions (Aug 2026), with issuing in use; ten modules on v2. ([case](/en/cases/sgi-financeiro-nfe-conciliacao))
- **Problem:** check, at the moment of receipt, whether the credit exists on the bank statement; the real statement did not have the format I assumed (a phone top-up and a paid bank slip would count as money received). **What I did:** read the real production statement, read-only, fixed the reader and locked the case in a test with an anonymized statement. **Result:** C6 statement check when a receipt is marked, with a one-day tolerance; direct bank integration approved on Nov 19, 2026, with automatic reconciliation still in validation. ([case](/en/cases/sgi-financeiro-nfe-conciliacao))
- **Problem:** inventory out of line before a physical count: three parallel inventories and manual outflows competing with automatic write-off. **What I did:** a diagnosis (the ledger was sound; the problem was the operating model), a single-entry ledger and a check of the 10 database functions that write to inventory. **Result:** direct posting closed only after that check (Nov 24, 2026). ([case](/en/cases/sgi-financeiro-nfe-conciliacao))
- **Problem:** two decisions that are hard to undo: buy a competitor and change what each shed does. **What I did:** a feasibility study with what I learned in the FGV MBA; a new layout and process management with the Sebraetec consultancies (Sebrae and SENAI). **Result:** competitor acquired in Nov 2024; new layout in 2025, with the two sheds swapping roles and process mapping as the base that links sales, PCP, production and data. ([case](/en/cases/gestao-aquisicao-relayout))
- **Problem:** a control panel on an old machine with non-standard wiring, a failing push-button and maintenance based on the operator's memory. **What I did:** reorganized the panel on May 25, 2026, labeled all the wiring and repositioned the emergency stop. **Result:** a panel in line with NR-10 and NR-12 principles, with no formal report or certification. ([case](/en/cases/gestao-aquisicao-relayout))

## Education, certificates and languages

### Education

- Business Administration, UFC, 2021.
- MBA in Business Management, FGV, Feb 2024–Apr 2025.
- FullCycle 4.0: final project (Ailow Cloud) delivered on Nov 16, 2026.

### Certificates

- FullCycle Training - Software Engineering, Geração Tech, Nov 2026.
- Process Mapping and Intelligent Automation, IEL - Instituto Euvaldo Lodi, Sep 2026.
- Costs and Pricing, IEL - Instituto Euvaldo Lodi, Jul 2026.
- Commercial Team Development, IEL - Instituto Euvaldo Lodi (IEL/CE), Jun 2026.
- Financial Management for Print Shops - Strategic Finance, Sebrae, Jul 2025.
- Agile Management with OKR, Sistema FIEC, Dec 2025.
- Entrepreneur Fair and Siará Tech Summit 2025, Sebrae, Oct 2025.
- NR-1 Workshop - Psychosocial Risks, Sistema FIEC, Aug 2025.
- Applying Artificial Intelligence to Agility in Print Shops, Sistema FIEC (IEL-CE), Jul 2025.
- Artificial Intelligence Applied to Business, Fundação Getulio Vargas, May 2025.

Proof: [certificates on LinkedIn](https://www.linkedin.com/in/pedro-fernand/details/certifications/).

### Media and talks

- Talk at Sindigráfica-CE (Apr 29, 2026); TV Verdes Mares interview (Feb 12, 2026); TV Record report (Oct 3, 2025); the Experiências Inspiradoras program, from UFC (Sep 5, 2025).

### Languages

- English: upper-intermediate.
