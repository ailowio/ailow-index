---
familia: "produto"
titulo: "Produto de ERP e back-office"
por_que_eu:
  - "Domínio de ERP por dentro: NF-e própria (mais de 20 Edge Functions, agosto de 2026), financeiro v2, conciliação do extrato C6 e estoque com ledger de porta única (10 funções do banco conferidas)."
  - "Discovery e evolução por rodadas com cliente real: 26 a 29/10/2026 na loja piloto do Cloud (cerca de 111 minutos de conversa) e 48 itens entregues em v1.11.0 a v1.13.0 a partir de pedidos de áudio, e a implantação definitiva na loja em 09/12/2026."
  - "Ponte entre a operação e o time de tecnologia: na fábrica desde 2015, hoje como sócio-gestor, e quem escreve, mede e decide o que entra no sistema, com as decisões registradas em ADR."
requisitos:
  - requisito: "ERP e back-office por dentro: financeiro, fiscal, estoque, produção"
    cobertura: "forte"
    evidencias: ["sgi-nfe-brasil-nfe", "sgi-financeiro-v2", "sgi-estoque-ledger", "sgi-conciliacao-c6", "sgi-cobranca-asaas-base-erp"]
  - requisito: "Discovery com usuários e clientes"
    cobertura: "forte"
    evidencias: ["cloud-discovery-loja-piloto", "cloud-v1-9-0-ondas"]
  - requisito: "Evolução de produto por rodadas e priorização de backlog"
    cobertura: "forte"
    evidencias: ["cloud-v1-10-0-produtos-modelagem", "cloud-v1-13-0-rodada-48-melhorias", "pulse-rodadas-v1-1-a-v1-2-2"]
  - requisito: "Documentação de requisitos e decisões, PRD e ADR"
    cobertura: "forte"
    evidencias: ["cloud-discovery-loja-piloto", "cloud-v1-10-0-produtos-modelagem"]
  - requisito: "Integração com sistemas externos e parceiros"
    cobertura: "forte"
    evidencias: ["sgi-nfe-brasil-nfe", "sgi-cobranca-asaas-base-erp", "sgi-central-atendimento", "sgi-conta-azul-oauth-outbox"]
  - requisito: "Conversa com a operação e com quem decide"
    cobertura: "parcial"
    evidencias: ["gestao-relayout-sebrae-senai", "gestao-aquisicao-concorrente", "midia-palestra-sindigrafica"]
  - requisito: "Métricas de produto e análise de uso"
    cobertura: "parcial"
    evidencias: ["pulse-read-model-p95", "site-lighthouse-ci-orcamento"]
  - requisito: "Gestão de processos e custos"
    cobertura: "parcial"
    evidencias: ["formacao-iel-ceara-2026", "formacao-fgv-mba"]
cases: ["sgi-financeiro-nfe-conciliacao", "ailow-cloud-saas", "gestao-aquisicao-relayout"]
---

Decido o que entra no sistema como sócio-gestor da Copel e como fundador da Ailow: ouço quem usa, priorizo, escrevo a decisão e confiro depois se ela resolveu. A lista acima mostra, por competência, o que já fiz no SGI e no Ailow Cloud, com a evidência de cada item.

## Limites atuais

- Métricas de uso: ainda não levantei o uso do Financeiro v2 nem dos módulos do Cloud; o que está medido hoje é desempenho, não adoção.
