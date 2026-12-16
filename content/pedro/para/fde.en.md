---
familia: "fde"
titulo: "On-site implementation"
por_que_eu:
  - "I take systems into use with a real customer: Ailow Cloud with discovery on Oct 26–29, 2026 and v1.0.0 in production on Nov 13, 2026; Pulse v1.0.0 about 15 hours after the first commit of the new repository; Cloud was permanently deployed at the pilot store on Dec 9, 2026."
  - "I diagnose in the field and say what broke: firmware undercounting and boot loops, RNF-02 failed in three rounds, an eight-loom MVP taken apart."
  - "I use AI in development and in the product, with review: five Cloud releases (v1.9.0 to v1.13.0) in nine days, with green CI on every PR; engineering harness in an open repository."
requisitos:
  - requisito: "Ship solutions to production and keep them in use"
    cobertura: "forte"
    evidencias: ["cloud-v1-0-0-producao", "pulse-v1-0-0", "sgi-nfe-brasil-nfe"]
  - requisito: "Working with the customer: discovery, setting expectations, presenting to technical and non-technical audiences"
    cobertura: "forte"
    evidencias: ["cloud-discovery-loja-piloto", "cloud-v1-9-0-ondas", "midia-palestra-sindigrafica"]
  - requisito: "TypeScript and JavaScript, with Node.js APIs"
    cobertura: "forte"
    evidencias: ["cloud-api-fastify-rls-ci-seguranca", "sgi-modulos-v2-antd", "sgi-ci-qualidade"]
  - requisito: "Testing, instrumentation, observability, CI/CD and code review"
    cobertura: "forte"
    evidencias: ["cloud-testes-k6-e2e-slo", "pulse-read-model-p95", "site-lighthouse-ci-orcamento"]
  - requisito: "Daily use of AI coding tools (Claude Code, Cursor, Copilot)"
    cobertura: "forte"
    evidencias: ["agentes-orquestracao-subagentes", "agentes-harness-publico"]
  - requisito: "Clear technical writing: design documents, ADRs, status updates"
    cobertura: "forte"
    evidencias: ["cloud-v1-10-0-produtos-modelagem", "pulse-rodadas-v1-1-a-v1-2-2", "agentes-harness-publico"]
  - requisito: "AI agents and RAG in production"
    cobertura: "parcial"
    evidencias: ["agente-producao-telegram", "agente-resumo-diario-n8n", "agente-lina-whatsapp-rag"]
  - requisito: "LLM APIs (Anthropic, OpenAI and others), prompt engineering and evals"
    cobertura: "parcial"
    evidencias: ["agente-sgi-consulta-com-fonte", "formacao-no-code-startup"]
  - requisito: "Python and SQL, with relational modeling"
    cobertura: "parcial"
    evidencias: ["pulse-coletor-mqtt-postgres", "sgi-estoque-ledger", "pulse-cadastro-maquinas-auditoria"]
  - requisito: "Managed cloud (AWS, Azure or GCP), with containers and secrets and IAM management"
    cobertura: "parcial"
    evidencias: ["cloud-v1-0-0-producao", "cloud-api-fastify-rls-ci-seguranca"]
  - requisito: "English, written and spoken"
    cobertura: "parcial"
    evidencias: ["formacao-ingles-intermediario-avancado"]
  - requisito: "Data engineering and platforms (dbt, Airflow, Snowflake, BigQuery, Databricks, Spark)"
    cobertura: "lacuna"
    evidencias: []
  - requisito: "Agent frameworks (Claude Agent SDK, LangGraph, Semantic Kernel) and MCP"
    cobertura: "lacuna"
    evidencias: []
  - requisito: "Infrastructure as code (Terraform, Pulumi, CDK, Bicep)"
    cobertura: "lacuna"
    evidencias: []
cases: ["ailow-cloud-saas", "pulse-iot-industrial", "agentes-ia-operacao", "sgi-financeiro-nfe-conciliacao"]
---

On-site implementation is the work I do: go into the operation, understand the process, write the system, put it into use and stay alongside the people who use it. In the software market this is called forward deployed engineering. The list above shows, skill by skill, what I have already done on real projects and the evidence for each item.

My coding history starts with the first SGI commit, on Dec 11, 2025, backed by industrial operations since 2015. What I show are dated deliveries, in the cases.

## Current limits

- Agents: I have not yet used an agent framework or published an MCP server; the SGI Agent runs its own loop and is still being validated.
- Cloud: the systems run on my own server with Docker Swarm, with no managed cloud, no Terraform and no managed secrets vault.
- RAG: the one I put into production was LINA's, which did not get adoption; I have not yet measured retrieval or cost per question with a vector store.
- Data engineering: I have no project with dbt, Airflow, Databricks or Spark.
- English: upper-intermediate, still without a proficiency certificate.
