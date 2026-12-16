---
nome: "Pedro Fernandes"
headline: "I manage operations and build the software behind them."
localizacao: "Fortaleza-CE"
linkedin: "https://www.linkedin.com/in/pedro-fernand/"
email: "pedrovictorfer@gmail.com"
site: "https://pedro.ailow.com.br"
---

## Summary

I joined Copel, my family's printing and textile manufacturer, in 2015, supporting the operation; today I am a managing partner. In Oct 2025 I founded Ailow to solve that operation's needs with systems, and the first product for another company is already in use at a pilot store.

I work alongside the people who use the system: I follow their routine, write the code, put it into use and go back to check what changed. Each item below shows the problem, what I did and the result, with its proof.

## Skills

### Product and software

Software development · TypeScript · JavaScript · Node.js (Fastify) · React with Vite · Ant Design and Mantine · Tailwind, Radix and shadcn/ui · Next.js and Astro · PWA and service worker · APIs with an OpenAPI contract · E2E and load testing (Playwright, k6) · CI/CD with GitHub Actions

### Data and infrastructure

PostgreSQL with RLS · Supabase and Edge Functions (Deno) · Linux · Docker and Docker Swarm · Virtual server (VPS) and Traefik · Security CI (gitleaks, Semgrep, Trivy)

### Industrial IoT

Industrial IoT · MQTT (Mosquitto) · ESP32 and FreeRTOS · Python · Control panels (NR-10 and NR-12)

### AI and automation

AI solutions · AI agents with n8n · LLM and RAG · Typed queries with a source checker · Agent evals · Process automation · Claude Code and Cursor with subagents

### Process, management and business

BPMN · Process mapping · Pricing · Cost management · Commercial management · Economic feasibility (NPV) · Industrial layout · ERP, NF-e and bank reconciliation · Discovery and customer-facing deployment · Agile management with OKR

## Experience

### Founder, Ailow, Oct 2025–present

Ailow was born from a need at Copel. Between Nov 2024 and 2025 the factory bought a competitor, merged the two operations into a single plant and became more complex; what I had been automating in n8n since Feb 2025 became a company on Oct 29, 2025, with Copel as customer zero for SGI and Pulse. Ailow Cloud is the first product for another company.

- **Problem:** Copel issued invoices, billed and planned production in separate tools, and the process report of Nov 14, 2025 asked for digital records and daily production in one place. **What I did:** as product owner, I built SGI, the factory ERP: in-house NF-e (Brazilian e-invoice) through the Brasil NFe API in Edge Functions (Deno on Supabase), billing through Asaas, production planning (PCP) and textile production, a tablet mode for the factory floor and the module-by-module migration to v2 in Ant Design, with AI subagents and my review of each task before the next one. **Result:** v1.0.0 on Dec 31, 2025, three weeks after the first commit; in version 2.630.1 (Nov 27, 2026), 99 Edge Functions, more than 600 migrations and 12 v2 modules, with the NF-e issued inside the system. ([case](/en/cases/sgi-financeiro-nfe-conciliacao) · ev:sgi-v1-0-0 · ev:sgi-repositorio-v2-630 · ev:sgi-nfe-brasil-nfe)
- **Problem:** money and inventory that could not be wrong: when a receipt was marked, nobody checked whether the credit existed at the bank, and inventory ran on three parallel controls on the eve of a physical count. **What I did:** before turning the screen on, I read the real C6 bank statement, read-only, and saw that the amount comes without a sign: a phone top-up and a paid bank slip would count as money received. I fixed the reader and locked the case in a test with an anonymized statement. In inventory, the diagnosis showed the ledger was sound and the problem was the operating model, and writes now go through a single entry point. **Result:** 10 database functions that write to inventory checked before direct posting was closed (Nov 24, 2026); statement check when a receipt is marked, with a one-day tolerance. ([case](/en/cases/sgi-financeiro-nfe-conciliacao) · ev:sgi-conciliacao-c6 · ev:sgi-estoque-ledger)
- **Problem:** loom production depended on manual logging, and the first sensor MVP, on eight looms, was taken apart on Aug 28, 2026. **What I did:** I rebuilt Pulse as a multi-company product: a specification with the decisions closed, a 20-session plan, Postgres with forced RLS and a live floor plan, on top of the MQTT broker I already ran. When the p95 of the machine cards sat at 400–480 ms, I changed the design (a read model in the worker and output data ready on the card) instead of touching the target. **Result:** p95 of 155–222 ms; v1.0.0 about 15 hours after the first commit of the new repository; 27 machines with a sensor on Dec 1, 2026 and the interface public since Dec 8, 2026. ([case](/en/cases/pulse-iot-industrial) · ev:pulse-read-model-p95 · ev:pulse-v1-0-0 · ev:pulse-piloto-novo-fabrica)
- **Problem:** after days on the factory floor, the ESP32 gateway started counting below the MVP average and, after four or five days of operation, went into a boot loop; the bench test caught none of it. **What I did:** the first hypothesis was pulses lost before reaching the gateway; comparing the previous code with the new one pointed to weaknesses in the firmware itself. I reviewed the code several times and flashed v1.9 to both gateways on Nov 18, 2026, at the end of the shift. **Result:** v1.9 in field validation since Nov 19, 2026, and the first readings pointed back to the earlier range; the firmware goes back to v1.0, from Feb 3, 2026, when I learned electronics from scratch. ([case](/en/cases/pulse-iot-industrial) · ev:pulse-subcontagem-firmware-v1-9 · ev:pulse-firmware-v1-0)
- **Problem:** an intimate apparel store, Marcant, needed a sales, products and customers system on the phone, and the owner is not technical: requests arrive as voice messages, mixed across modules. **What I did:** discovery at the store (about 111 minutes of recorded conversation and a visit on Oct 29, 2026), PRD, a Fastify API with an OpenAPI 3.1 contract and RLS per company, security CI from the first release and pipeline deploys with my approval. Each voice message from the customer becomes a plan per module, carried out by subagents, at most two at a time, with a diff review before the merge. **Result:** v1.0.0 in production on Nov 13, 2026; five releases (v1.9.0 to v1.13.0) in nine days, with 138 E2E scenarios green in CI and 48 items in a single round; final rollout at the store on Dec 9, 2026, on the owner's and the operator's phones. ([case](/en/cases/ailow-cloud-saas) · ev:cloud-v1-0-0-producao · ev:cloud-v1-13-0-rodada-48-melhorias · ev:cloud-implantacao-loja-piloto)

### Automation and applied AI, Copel and Ailow, Feb 2025–present

I learned to program by automating Copel's routine in n8n, on a Linux server I rented on Feb 17, 2025. Those flows produced the factory's first production planning, the finance automations and the AI agents I use every day.

- **Problem:** bring AI to querying the factory's numbers without the model inventing data: a wrong number in finance or production becomes a wrong decision. **What I did:** the SGI Agent, inside the ERP: the model does not write SQL, it queries a closed list of views through typed tools, sees only what each user is allowed to see, and a checker blocks any answer with a number that is not in the sources. I measured before and after with my own eval of 107 questions checked by SQL. **Result:** 98.1% accuracy (it was 80.4%) and, on off-script questions, from 46% to 100%; in production since Nov 25, 2026. ([case](/en/cases/agentes-ia-operacao) · ev:agente-sgi-consulta-com-fonte)
- **Problem:** Copel had no production planning (PCP): the order was created in Conta Azul, the ERP at the time, and did not reach the person planning production on its own. **What I did:** I installed n8n on my VPS and connected the first API, Conta Azul's, through OAuth 2.0 (Mar 20, 2025). Every 5 minutes the flow fetched new orders and created in Asana one task per order and one subtask per item, for the person in charge of PCP. **Result:** Copel's first PCP, orchestrated by API, ran in 2025 until SGI took over that part; the name Ailow, artificial intelligence with low-code, comes from this phase. ([case](/en/cases/agentes-ia-operacao) · ev:vps-servidor-proprio · ev:n8n-conta-azul-api · ev:n8n-pcp-asana)
- **Problem:** management needed production and finance numbers day to day, and the report depended on someone putting it together. **What I did:** a Production Agent on Telegram that queries the looms' production database; a daily management summary in n8n; an audio transcriber; and, in finance, Pix alerts in the sales group, payroll receipts and bank slip management. Before them, LINA, a customer service agent on WhatsApp with RAG and about 14 flows, got no adoption: customers preferred the portal, and it was with her that I learned to write a good prompt. **Result:** Production Agent active since Jan 22, 2026, daily summary since Jul 3, 2026 and the transcriber in daily use since Oct 10, 2025; LINA was discontinued and the lesson was recorded. ([case](/en/cases/agentes-ia-operacao) · ev:agente-producao-telegram · ev:agente-resumo-diario-n8n · ev:agente-lina-whatsapp-rag)

### Copel (printing and textile manufacturer, family company): managing partner today, 2015–present

I joined in May 2015, supporting the factory's day-to-day. Before writing code for the factory, I managed it: it was management that asked for the code.

- **Problem:** a direct competitor, in the same textile line, was offered at an attractive price: a decision that is hard to undo, paid with our own capital. **What I did:** an economic and financial feasibility study (Nov 25, 2024) with the output of each machine family, every cost and the monthly cash flow for 2025, and an acceptance criterion set beforehand: NPV greater than zero, with what I was studying in the FGV MBA. **Result:** purchase in Nov 2024 of the assets, the team and the lease of the Eusébio operation; in 2025, the decision to bring both operations into our plant. ([case](/en/cases/gestao-aquisicao-relayout) · ev:gestao-aquisicao-concorrente · ev:formacao-fgv-mba)
- **Problem:** two operations and a lease weighing on us: everything had to fit in our plant, and the move exposed an electrical installation of which almost nothing could be reused. **What I did:** I hired two Sebraetec consultancies (Sebrae, carried out by SENAI with a 70% subsidy) and redesigned the factory end to end: raw material comes in at the back and shipping sits at the front. The move of Jul 19, 2025 followed a phased plan, and I closely followed the electrical work with ART (Brazilian technical responsibility record), from low voltage to the grounding grid. **Result:** grosgrain travel from 110.41 m to 34.18 m and PP cord from 82.64 m to 42.64 m; grounding measured at 2.46 Ω, within the standard; with the space freed up, the purchase of two automatic tipping machines and a 12-head loom. ([case](/en/cases/gestao-aquisicao-relayout) · ev:gestao-layout-deslocamento · ev:gestao-reforma-eletrica-art)
- **Problem:** with the physical side organized, information still was not: records to digitize, daily production scattered and machines without monitoring; and an old control panel, with non-standard wiring and a failing push-button, depended on the operator's memory. **What I did:** with the SENAI consultancy I mapped the operation's SIPOC, the current and future processes and the SOPs, and turned the recommendation to digitize into a project; on the plant, I reorganized the control panel on May 25, 2026, with labeled wiring and the emergency stop repositioned, before installing any sensor. **Result:** report signed on Nov 14, 2025 and the first SGI commit on Dec 11, 2025; the panel follows NR-10 and NR-12 principles (no formal report or certification), and the sequence of safety, panel, sensor and data became Pulse's path. ([case](/en/cases/gestao-aquisicao-relayout) · ev:gestao-processos-sebraetec · ev:gestao-nr10-nr12-quadro-de-comando)

## Education, training and languages

### Education

- Business Administration, UFC, 2021.
- MBA in Business Management, FGV, Feb 2024–Apr 2025. I used it in the feasibility study for buying a competitor, with NPV greater than zero as the criterion.
- FullCycle 4.0, Geração Tech: final project (Ailow Cloud) delivered on Nov 16, 2026.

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

- Copel honored at Sebrae Comunica 2026, Territory Recognition category (Dec 10, 2026); I represented the company on stage.
- Talk at Sindigráfica-CE (Apr 29, 2026); TV Verdes Mares interview (Feb 12, 2026); TV Cidade Record report (Oct 3, 2025); the Experiências Inspiradoras program, from UFC (Sep 5, 2025).

### Languages

- English: upper-intermediate.
