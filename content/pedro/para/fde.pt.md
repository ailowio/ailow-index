---
familia: "fde"
titulo: "Implantação junto ao cliente"
por_que_eu:
  - "Levo sistemas ao uso com cliente real: Ailow Cloud com discovery em 26 a 29/10/2026 e v1.0.0 em produção em 13/11/2026; Pulse v1.0.0 cerca de 15 horas depois do primeiro commit do repositório novo; o Cloud foi implantado de forma definitiva na loja piloto em 09/12/2026."
  - "Diagnostico em campo e conto o que quebrou: subcontagem e reinício em loop do firmware, RNF-02 reprovado em três rodadas, MVP de oito teares desmontado."
  - "Uso IA no desenvolvimento e em produto, com revisão: cinco versões do Cloud (v1.9.0 a v1.13.0) em nove dias, com CI verde em cada PR; harness de engenharia em repositório aberto."
requisitos:
  - requisito: "Levar soluções à produção e mantê-las em uso"
    cobertura: "forte"
    evidencias: ["cloud-v1-0-0-producao", "pulse-v1-0-0", "sgi-nfe-brasil-nfe"]
  - requisito: "Trabalho com o cliente: discovery, combinação de expectativas, apresentação para públicos técnicos e não técnicos"
    cobertura: "forte"
    evidencias: ["cloud-discovery-loja-piloto", "cloud-v1-9-0-ondas", "midia-palestra-sindigrafica"]
  - requisito: "TypeScript e JavaScript, com API em Node.js"
    cobertura: "forte"
    evidencias: ["cloud-api-fastify-rls-ci-seguranca", "sgi-modulos-v2-antd", "sgi-ci-qualidade"]
  - requisito: "Testes, instrumentação, observabilidade, CI/CD e revisão de código"
    cobertura: "forte"
    evidencias: ["cloud-testes-k6-e2e-slo", "pulse-read-model-p95", "site-lighthouse-ci-orcamento"]
  - requisito: "Uso diário de ferramentas de código com IA (Claude Code, Cursor, Copilot)"
    cobertura: "forte"
    evidencias: ["agentes-orquestracao-subagentes", "agentes-harness-publico"]
  - requisito: "Escrita técnica clara: documentos de design, ADRs, relatos de andamento"
    cobertura: "forte"
    evidencias: ["cloud-v1-10-0-produtos-modelagem", "pulse-rodadas-v1-1-a-v1-2-2", "agentes-harness-publico"]
  - requisito: "Agentes de IA e RAG em produção"
    cobertura: "parcial"
    evidencias: ["agente-producao-telegram", "agente-resumo-diario-n8n", "agente-lina-whatsapp-rag"]
  - requisito: "APIs de LLM (Anthropic, OpenAI e outras), prompt engineering e evals"
    cobertura: "parcial"
    evidencias: ["agente-sgi-consulta-com-fonte", "formacao-no-code-startup"]
  - requisito: "Python e SQL, com modelagem relacional"
    cobertura: "parcial"
    evidencias: ["pulse-coletor-mqtt-postgres", "sgi-estoque-ledger", "pulse-cadastro-maquinas-auditoria"]
  - requisito: "Nuvem gerenciada (AWS, Azure ou GCP), com containers e gestão de segredos e IAM"
    cobertura: "parcial"
    evidencias: ["cloud-v1-0-0-producao", "cloud-api-fastify-rls-ci-seguranca"]
  - requisito: "Inglês, escrito e falado"
    cobertura: "parcial"
    evidencias: ["formacao-ingles-intermediario-avancado"]
  - requisito: "Engenharia de dados e plataformas (dbt, Airflow, Snowflake, BigQuery, Databricks, Spark)"
    cobertura: "lacuna"
    evidencias: []
  - requisito: "Frameworks de agentes (Claude Agent SDK, LangGraph, Semantic Kernel) e MCP"
    cobertura: "lacuna"
    evidencias: []
  - requisito: "Infraestrutura como código (Terraform, Pulumi, CDK, Bicep)"
    cobertura: "lacuna"
    evidencias: []
cases: ["ailow-cloud-saas", "pulse-iot-industrial", "agentes-ia-operacao", "sgi-financeiro-nfe-conciliacao"]
---

Implantar junto ao cliente é o trabalho que faço: ir à operação, entender o processo, escrever o sistema, colocá-lo em uso e continuar ao lado de quem usa. No mercado de software, isso tem o nome de forward deployed engineering. A lista acima mostra, competência por competência, o que já fiz em projeto real e a evidência de cada item.

Meu histórico em código começa com o primeiro commit do SGI, em 11/12/2025, apoiado em operação industrial desde 2015. O que mostro são entregas datadas, nos cases.

## Limites atuais

- Agentes: ainda não usei um framework de agentes nem publiquei um servidor MCP; o Agente SGI usa um laço próprio e ainda está em validação.
- Nuvem: os sistemas rodam em servidor próprio com Docker Swarm, sem nuvem gerenciada, sem Terraform e sem cofre de segredos gerenciado.
- RAG: o que coloquei em produção foi o da LINA, que não teve adesão; ainda não medi recuperação nem custo por pergunta com um vector store.
- Engenharia de dados: não tenho projeto com dbt, Airflow, Databricks ou Spark.
- Inglês: intermediário-avançado, ainda sem certificado de proficiência.
