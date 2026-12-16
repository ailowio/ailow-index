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

Automation started at Copel, where orders did not reach the production planner on their own. One concrete case of applied AI: the SGI Agent answers questions about the system with data from the database and shows where each number came from. The list above shows what I have done in each part, with the evidence; the only partial item is the last one, because I created the agents but have no evidence yet of testing, refactoring and documenting the n8n workflows.

## Current limits

- Usage volume: I have not yet measured how many queries per week the Production Agent receives or who reads the daily summary.
- Workflows: the existing flows do not yet have published tests or documentation.
- SGI Agent: it is still being validated.
