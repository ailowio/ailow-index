---
familia: "produto"
titulo: "ERP and back-office product"
por_que_eu:
  - "ERP knowledge from the inside: in-house NF-e (more than 20 Edge Functions, Aug 2026), finance v2, C6 statement reconciliation and inventory with a single-entry ledger (10 database functions checked)."
  - "Discovery and evolution in rounds with a real customer: Oct 26–29, 2026 at the Cloud pilot store (about 111 minutes of conversation) and 48 items delivered in v1.11.0 to v1.13.0 from audio requests, and the permanent deployment at the store on Dec 9, 2026."
  - "A bridge between operations and the technology team: at the factory since 2015, managing partner today, and the one who writes, measures and decides what goes into the system, with decisions recorded in ADRs."
requisitos:
  - requisito: "ERP and back office from the inside: finance, tax, inventory, production"
    cobertura: "forte"
    evidencias: ["sgi-nfe-brasil-nfe", "sgi-financeiro-v2", "sgi-estoque-ledger", "sgi-conciliacao-c6", "sgi-cobranca-asaas-base-erp"]
  - requisito: "Discovery with users and customers"
    cobertura: "forte"
    evidencias: ["cloud-discovery-loja-piloto", "cloud-v1-9-0-ondas"]
  - requisito: "Product evolution in rounds and backlog prioritization"
    cobertura: "forte"
    evidencias: ["cloud-v1-10-0-produtos-modelagem", "cloud-v1-13-0-rodada-48-melhorias", "pulse-rodadas-v1-1-a-v1-2-2"]
  - requisito: "Requirements and decision documentation, PRD and ADR"
    cobertura: "forte"
    evidencias: ["cloud-discovery-loja-piloto", "cloud-v1-10-0-produtos-modelagem"]
  - requisito: "Integration with external systems and partners"
    cobertura: "forte"
    evidencias: ["sgi-nfe-brasil-nfe", "sgi-cobranca-asaas-base-erp", "sgi-central-atendimento", "sgi-conta-azul-oauth-outbox"]
  - requisito: "Working with operations and decision-makers"
    cobertura: "parcial"
    evidencias: ["gestao-relayout-sebrae-senai", "gestao-aquisicao-concorrente", "midia-palestra-sindigrafica"]
  - requisito: "Product metrics and usage analysis"
    cobertura: "parcial"
    evidencias: ["pulse-read-model-p95", "site-lighthouse-ci-orcamento"]
  - requisito: "Process and cost management"
    cobertura: "parcial"
    evidencias: ["formacao-iel-ceara-2026", "formacao-fgv-mba"]
cases: ["sgi-financeiro-nfe-conciliacao", "ailow-cloud-saas", "gestao-aquisicao-relayout"]
---

I decide what goes into the system as a managing partner at Copel and as the founder of Ailow: I listen to the people who use it, prioritize, write the decision down and check later whether it solved the problem. The list above shows, skill by skill, what I have done in SGI and Ailow Cloud, with the evidence for each item.

## Current limits

- Usage metrics: I have not yet measured the use of Finance v2 or of the Cloud modules; what is measured today is performance, not adoption.
