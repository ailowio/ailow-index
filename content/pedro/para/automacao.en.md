---
familia: "automacao"
titulo: "Automation and applied AI"
por_que_eu:
  - "n8n with agents in production: Production Agent on Telegram active since Jan 22, 2026 and a daily management summary active since Jul 3, 2026."
  - "Postgres in production as the base of everything: Pulse with forced RLS, the Cloud API with RLS per company, SGI inventory with a single-entry ledger (10 database functions checked)."
  - "I integrate real APIs and ship micro-systems: NF-e with Brasil NFe (more than 20 Edge Functions), billing on Asaas, a customer-service center with Chatwoot and the official Meta API."
requisitos:
  - requisito: "n8n with workflows in production"
    cobertura: "forte"
    evidencias: ["agente-producao-telegram", "agente-resumo-diario-n8n", "agentes-administrativos-pcp-n8n"]
  - requisito: "Databases (mostly Postgres) in production"
    cobertura: "forte"
    evidencias: ["pulse-v1-0-0", "cloud-api-fastify-rls-ci-seguranca", "sgi-estoque-ledger"]
  - requisito: "AI agents running in production"
    cobertura: "forte"
    evidencias: ["agente-producao-telegram", "agente-resumo-diario-n8n"]
  - requisito: "Integrate APIs, databases and external services"
    cobertura: "forte"
    evidencias: ["sgi-nfe-brasil-nfe", "sgi-cobranca-asaas-base-erp", "sgi-central-atendimento"]
  - requisito: "Build internal micro-systems and MVPs"
    cobertura: "forte"
    evidencias: ["pulse-v1-0-0", "cloud-v1-0-0-producao", "sgi-modo-tablet"]
  - requisito: "Create AI agents; test, refactor and document workflows"
    cobertura: "parcial"
    evidencias: ["agente-sgi-consulta-com-fonte", "agentes-administrativos-pcp-n8n"]
cases: ["agentes-ia-operacao", "sgi-financeiro-nfe-conciliacao", "pulse-iot-industrial"]
---

The requirements above come from the description of an Automations Developer job that I read (only the first page of the form). The only partial coverage is the last one: I have created agents, but I have no specific evidence of testing, refactoring and documenting the n8n workflows.

## What is still missing and the plan

| Gap | What I do | Evidence that goes on this site | Deadline |
|---|---|---|---|
| Volume of agent use | Count queries per week to the Production Agent and who reads the daily summary | Update to the "AI agents in operation" case numbers | Next 60 days |
| Workflow tests and documentation | Document and test the existing flows and publish the method | Diary entry | Next 60 days |
| SGI Agent eval | Check the eval and publish the numbers | Update to the case and the diary entry | Jan 7, 2027 |
