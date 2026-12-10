---
familia: "produto"
titulo: "Product Manager de ERP e back-office"
por_que_eu:
  - "Domínio de ERP por dentro: NF-e própria (mais de 20 Edge Functions, agosto de 2026), financeiro v2, conciliação do extrato C6 e estoque com ledger de porta única (10 funções do banco conferidas)."
  - "Discovery e evolução por rodadas com cliente real: 26 a 29/10/2026 na loja piloto do Cloud (cerca de 111 minutos de conversa) e 48 itens entregues em v1.11.0 a v1.13.0 a partir de pedidos de áudio, e a implantação definitiva na loja em 09/12/2026."
  - "Ponte entre a operação e o time de tecnologia: sócio-gestor da fábrica desde 2015 e quem escreve, mede e decide o que entra no sistema, com as decisões registradas em ADR."
requisitos:
  - requisito: "Domínio de ERP e back-office: financeiro, fiscal, estoque, produção (derivado da família; não confirmado em vaga)"
    cobertura: "forte"
    evidencias: ["sgi-nfe-brasil-nfe", "sgi-financeiro-v2", "sgi-estoque-ledger", "sgi-conciliacao-c6", "sgi-cobranca-asaas-base-erp"]
  - requisito: "Discovery com usuários e clientes (derivado da família; não confirmado em vaga)"
    cobertura: "forte"
    evidencias: ["cloud-discovery-loja-piloto", "cloud-v1-9-0-ondas"]
  - requisito: "Evolução de produto por rodadas e priorização de backlog (derivado da família; não confirmado em vaga)"
    cobertura: "forte"
    evidencias: ["cloud-v1-10-0-produtos-modelagem", "cloud-v1-13-0-rodada-48-melhorias", "pulse-rodadas-v1-1-a-v1-2-2"]
  - requisito: "Documentação de requisitos e decisões, PRD e ADR (derivado da família; não confirmado em vaga)"
    cobertura: "forte"
    evidencias: ["cloud-discovery-loja-piloto", "cloud-v1-10-0-produtos-modelagem"]
  - requisito: "Integração com sistemas externos e ecossistema de parceiros (derivado da família; não confirmado em vaga)"
    cobertura: "forte"
    evidencias: ["sgi-nfe-brasil-nfe", "sgi-cobranca-asaas-base-erp", "sgi-central-atendimento", "sgi-conta-azul-oauth-outbox"]
  - requisito: "Gestão de stakeholders e comunicação com a operação (derivado da família; não confirmado em vaga)"
    cobertura: "parcial"
    evidencias: ["gestao-relayout-sebrae-senai", "gestao-aquisicao-concorrente", "midia-palestra-sindigrafica"]
  - requisito: "Métricas de produto e análise de uso (derivado da família; não confirmado em vaga)"
    cobertura: "parcial"
    evidencias: ["pulse-read-model-p95", "site-lighthouse-ci-orcamento"]
  - requisito: "Gestão de processos e custos (derivado da família; não confirmado em vaga)"
    cobertura: "parcial"
    evidencias: ["formacao-iel-ceara-2026", "formacao-fgv-mba"]
  - requisito: "Experiência formal com o cargo de Product Manager (derivado da família; não confirmado em vaga)"
    cobertura: "lacuna"
    evidencias: []
cases: ["sgi-financeiro-nfe-conciliacao", "ailow-cloud-saas", "gestao-aquisicao-relayout"]
---

Atenção: ainda não li descrições reais de vagas de Product Manager de ERP. Os requisitos acima derivam da definição da função (ERP e back-office), não de vagas, e cada linha está marcada como "não confirmado em vaga". Quando eu tiver 2 ou 3 descrições reais, esta matriz é refeita.

## O que ainda falta e o plano

| Lacuna | O que faço | Evidência que vai para este site | Prazo |
|---|---|---|---|
| Cargo formal de Product Manager | Declarado: o papel de dono de produto aparece como sócio-gestor (Copel) e fundador (Ailow), sem o cargo | Esta página | sem prazo; é fato |
| Métricas de uso e adoção de produto | Levantar o uso do Financeiro v2 e dos módulos do Cloud | Atualização dos cases | Próximos 60 dias |
| Descrições reais das vagas de produto | Colar 2 ou 3 descrições de Product Manager de ERP e refazer a matriz | Esta página | 07/01/2027 |
