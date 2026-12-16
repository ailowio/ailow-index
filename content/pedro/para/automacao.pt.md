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

A automação começou na Copel, onde o pedido não chegava sozinho a quem planejava a produção. Um caso concreto de IA aplicada: o Agente SGI responde às consultas sobre o sistema com os dados do banco e mostra de onde veio cada número. A lista acima mostra o que já fiz em cada parte, com a evidência; a única cobertura parcial é a última, porque criei os agentes, mas ainda não tenho evidência de teste, refatoração e documentação dos workflows em n8n.

## Limites atuais

- Volume de uso: ainda não medi quantas consultas por semana o Agente de Produção recebe nem quem lê o resumo diário.
- Workflows: os fluxos existentes ainda não têm testes nem documentação publicados.
- Agente SGI: ainda está em validação.
