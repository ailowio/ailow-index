---
titulo: "Ailow Cloud: multi-company SaaS, from discovery to deploy"
cliente: "Cloud pilot store (intimate apparel shop)"
periodo: "Oct 2026 to Dec 2026"
status: "producao"
stack: ["React", "Vite", "PWA", "WebAssembly", "Fastify", "Zod", "OpenAPI 3.1", "Postgres", "RLS", "Mantine", "Docker Swarm", "Traefik", "nginx", "GitHub Actions", "gitleaks", "Semgrep", "Trivy", "k6", "Schemathesis", "Spectral", "Playwright", "Prometheus"]
evidencias: ["cloud-discovery-loja-piloto", "cloud-api-fastify-rls-ci-seguranca", "cloud-testes-k6-e2e-slo", "cloud-rnf02-reprovado-tres-rodadas", "cloud-v1-0-0-producao", "cloud-v1-9-0-ondas", "cloud-v1-10-0-produtos-modelagem", "cloud-v1-13-0-rodada-48-melhorias", "agentes-orquestracao-subagentes", "formacao-fullcycle-4-0", "cloud-implantacao-loja-piloto", "cloud-leitor-qr-iphone-zxing", "cloud-front-react-mantine-pwa"]
familias: ["A", "C"]
resumo: "Multi-company SaaS with RLS: discovery on Oct 26–29, 2026, v1.0.0 on Nov 13, 2026, v1.9.0 to v1.13.0 in nine days and permanent deployment at the pilot store on Dec 9, 2026, with an iPhone QR reader (v1.14.0)."
---

**Updated on Dec 10, 2026.** **In one line:** from discovery with a real store (Oct 26–29, 2026) to v1.0.0 in production on Nov 13, 2026, five releases (v1.9.0 to v1.13.0) in nine days, driven by the customer's voice-message requests, with 138 E2E scenarios green in CI, and permanent deployment at the pilot store on Dec 9, 2026, on the owner's and the operator's phones.

## Context

Ailow Cloud is a multi-company SaaS. It was my final project for the FullCycle 4.0 course (delivered on Nov 16, 2026) and, at the same time, a product with a real customer: a pilot intimate apparel store. I was responsible for discovery, the PRD, architecture, deploy and the evolution rounds.

On Dec 9, 2026 Cloud was permanently deployed at the pilot store (Marcant), on the owner's and the operator's phones, according to my account. This is the point where it stops being a series of versions tested with the customer and becomes the app the store uses. The repository is open and has 23 ADRs.

## Problem

At the pilot store, every sale went through three tools: the paper sales pad, the card machine and the system on the computer. The owner is not technical and asks for changes by voice message, with several modules in the same message: the system had to be built from scratch, reach the phone at the counter and keep evolving at the speed of those requests, without the rush mixing the code of the parallel work streams. Discovery was about 111 minutes of recorded conversation and a store visit on Oct 29, 2026; the first draft of the sales screen was made on paper, in the store, together with the customer. From that came the synthesis, the journeys and the PRD.

## Constraints

- Isolation per company: one store's data never shows up for another (RLS in the database).
- A latency requirement (RNF-02) treated as an acceptance criterion, with a load test.
- Production deploy only with human approval: the pipeline triggers and stops, waiting for my click.
- Customer requests arrive as voice messages, mixed across modules, and parallel workstreams cannot mix code.

## Decisions and trade-offs

- **Contract first:** Fastify API with an OpenAPI 3.1 contract and Zod validation; contract tests with Spectral and Schemathesis.
- **RLS per company** in Postgres: isolation lives in the database, not only in the application.
- **Security CI from the first version:** verify, gitleaks, Semgrep, SCA and Trivy (Nov 10, 2026).
- **Simple infrastructure:** Docker Swarm with Traefik and nginx. Cost: no managed cloud or IaC (a limit I declare at /en/para/fde).
- **Modeling as the grid axis (v1.10.0), decided in an ADR:** Slim and Plus become an axis tied only to the categories that use it, and cost can be set per variation. I also decided, in an ADR, the company's business hours per weekday (ADR 022).
- **Only the postal code leaves the system (ADR 021).** In v1.13.0 the customer form gained tax ID, birthday and address by postal code; the ViaCEP lookup carries only the postal code, and if the service is down the address is filled in by hand.
- **PWA with a shell-only service worker.** The app is installable and opens its shell offline, but nothing from the API (session, users, company) goes through the service worker or into the cache.
- **QR reader on the iPhone with ZXing in WebAssembly (ADR 023, v1.14.0).** Safari has no native reader; the library is loaded only when the native one cannot read QR and is served from our own domain, never a CDN. Alternatives dropped for lack of maintenance: a plain JavaScript reader with no new release since 2021 and another that imposes its own camera control. The cost: about 946 kB on the first read on the iPhone.
- **Voice-message rounds:** the customer's audio becomes a plan per wave or per module; an orchestrator session launches one subagent per task, at most two at a time and one module at a time; each task is a short branch, a PR and green CI, and I review the diff before the merge.

## Architecture

Front end in React 19 and TypeScript with Vite 8, React Router 8 and Mantine 9, as a PWA; Fastify API with OpenAPI 3.1; Postgres with RLS per company. GitHub Actions pipeline: verify, gitleaks, Semgrep, SCA, Trivy, contract tests, k6 load, four E2E flows with Playwright (the suite grew to 135 and then 138 scenarios) and SLO alerts (Prometheus). Pipeline deploy on Docker Swarm behind Traefik, with human approval.

## What broke and how I fixed it

- **RNF-02 failed in three rounds in production**, according to the changelog of version 1.0.1, the first one deployed by the pipeline with approval.
- **The sales catalog loaded only the first 200 items**, which would make a larger store lose categories. The other workstream's tests exposed the problem and both sessions fixed the same defect. A tap hint on the variation also showed up off-screen on a product with 128 variations, and became a variation picker with search.
- **Migration dated before one already in production** (Customers versus business hours): the deploy would have failed. I renamed it before deploying.
- **The secret scan flagged a fictitious test value.** I recorded the exception with a review date, instead of turning the rule off.
- **An outage of about one hour at GitHub Actions** kept the CHANGELOG PR from triggering CI. I replaced it with another PR, which passed in full before the deploy.
- **On the iPhone, the sale fell back to manual search.** The New sale QR reader depended on the browser's native reader, which Safari does not provide. It showed up while preparing the deployment on the customer's iPhone; I wrote the test first (ZXing reads the QR of the app's own labels) and made CI run the 4 critical flows and the reader on WebKit. Final acceptance is on the real device, and this record does not include it.
- **Two parallel workstreams broke each other's tests.** I started agreeing on merge order, versioning by merge order, and separate ports and worktrees.

## Result

- Discovery on Oct 26–29, 2026 (about 111 min of recorded conversation) and v1.0.0 in production on Nov 13, 2026.
- v1.9.0 (Nov 24, 2026): waves requested by voice message by the pilot store, with 135 and then 138 E2E scenarios green.
- v1.10.0 (Dec 1, 2026): 16 requests from one voice message delivered; product with 128 variations.
- v1.11.0 to v1.13.0 (Dec 2, 2026): 48 items published in four releases (1.11.0, 1.12.0, 1.12.1 and 1.13.0), each close with a CHANGELOG and diary.
- v1.14.0 (Dec 9, 2026): QR reader on the iPhone, on the day of the permanent deployment at the pilot store.
- Five Cloud releases (v1.9.0 to v1.13.0) in nine days, from Nov 24 to Dec 2, 2026. That is not proof that review is unnecessary: it is the method that keeps the merge with me.

## Stack

React, Vite, PWA, WebAssembly (ZXing), Fastify, Zod, OpenAPI 3.1, Postgres with RLS, Mantine, Docker Swarm, Traefik, nginx, GitHub Actions, gitleaks, Semgrep, Trivy, k6, Schemathesis, Spectral, Playwright, Prometheus.
