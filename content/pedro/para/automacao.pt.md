---
familia: "automacao"
titulo: "Automação e IA aplicada"
por_que_eu:
  - "n8n com agentes em produção: Agente de Produção no Telegram ativo desde 22/01/2026 e resumo diário de gestão ativo desde 03/07/2026."
  - "Postgres em produção como base de tudo: Pulse com RLS forçada, API do Cloud com RLS por empresa, estoque do SGI com ledger de porta única (10 funções do banco conferidas)."
  - "Integro APIs reais e entrego micro-sistemas: NF-e com Brasil NFe (mais de 20 Edge Functions), cobrança no Asaas, central de atendimento com Chatwoot e a API oficial da Meta."
requisitos:
  - requisito: "n8n com workflows em produção"
    cobertura: "forte"
    evidencias: ["agente-producao-telegram", "agente-resumo-diario-n8n", "agentes-administrativos-pcp-n8n"]
  - requisito: "Bancos de dados (majoritariamente Postgres) em produção"
    cobertura: "forte"
    evidencias: ["pulse-v1-0-0", "cloud-api-fastify-rls-ci-seguranca", "sgi-estoque-ledger"]
  - requisito: "Agentes de IA rodando em produção"
    cobertura: "forte"
    evidencias: ["agente-producao-telegram", "agente-resumo-diario-n8n"]
  - requisito: "Integrar APIs, bancos de dados e serviços externos"
    cobertura: "forte"
    evidencias: ["sgi-nfe-brasil-nfe", "sgi-cobranca-asaas-base-erp", "sgi-central-atendimento"]
  - requisito: "Construir micro-sistemas e MVPs internos"
    cobertura: "forte"
    evidencias: ["pulse-v1-0-0", "cloud-v1-0-0-producao", "sgi-modo-tablet"]
  - requisito: "Criar agentes de IA; testar, refatorar e documentar workflows"
    cobertura: "parcial"
    evidencias: ["agente-sgi-consulta-com-fonte", "agentes-administrativos-pcp-n8n"]
cases: ["agentes-ia-operacao", "sgi-financeiro-nfe-conciliacao", "pulse-iot-industrial"]
---

Os requisitos acima vêm da descrição de uma vaga de Automations Developer que li (só a primeira página do formulário). A única cobertura parcial é a última: criar agentes eu criei, mas não tenho evidência específica de teste, refatoração e documentação dos workflows em n8n.

## O que ainda falta e o plano

| Lacuna | O que faço | Evidência que vai para este site | Prazo |
|---|---|---|---|
| Volume de uso dos agentes | Levantar consultas por semana do Agente de Produção e quem lê o resumo diário | Atualização dos números do case "Agentes de IA em operação" | {{PREENCHER: data do levantamento de uso dos agentes}} |
| Testes e documentação de workflows | Documentar e testar os fluxos existentes e publicar o método | Entrada no diário | {{PREENCHER: data da documentação dos workflows em n8n}} |
| Eval do Agente SGI | Conferir o eval e publicar os números | Atualização do case e da entrada do diário | 07/01/2027 |
