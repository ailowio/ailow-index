---
familia: "fde"
titulo: "Forward Deployed Engineer / AI Solutions"
por_que_eu:
  - "I take systems to production with a real customer: Ailow Cloud with discovery on Oct 26–29, 2026 and v1.0.0 in production on Nov 13, 2026; Pulse v1.0.0 about 15 hours after the first commit of the new repository; Cloud was permanently deployed at the pilot store on Dec 9, 2026."
  - "I diagnose in the field and say what broke: firmware undercounting and boot loops, RNF-02 failed in three rounds, an eight-loom MVP taken apart."
  - "I use AI in development and in the product, with review: five Cloud releases (v1.9.0 to v1.13.0) in nine days, with green CI on every PR; engineering harness in an open repository."
requisitos:
  - requisito: "Ship solutions to production, with a track record (software engineering)"
    cobertura: "forte"
    evidencias: ["cloud-v1-0-0-producao", "pulse-v1-0-0", "sgi-nfe-brasil-nfe"]
  - requisito: "Customer-facing experience: discovery, expectation management, presenting to technical and non-technical audiences"
    cobertura: "forte"
    evidencias: ["cloud-discovery-loja-piloto", "cloud-v1-9-0-ondas", "midia-palestra-sindigrafica"]
  - requisito: "TypeScript/JavaScript (at least one of TypeScript, JavaScript, Go or Java) and Node.js APIs"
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
  - requisito: "Strong Python and SQL, relational modeling"
    cobertura: "parcial"
    evidencias: ["pulse-coletor-mqtt-postgres", "sgi-estoque-ledger", "pulse-cadastro-maquinas-auditoria"]
  - requisito: "Managed cloud (AWS, Azure or GCP), with containers and secrets/IAM management"
    cobertura: "parcial"
    evidencias: ["cloud-v1-0-0-producao", "cloud-api-fastify-rls-ci-seguranca"]
  - requisito: "Strong English, written and spoken"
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

Forward Deployed Engineer is the work I do: go to the customer, understand the process, write the system, put it in production and stay alongside it. The requirements above come from the Forward Deployed Engineer (AI) and Senior Forward Deployed Engineer (AI & Data) job descriptions I read; the coverage column says what is strong, partial or a gap, and each item points to its evidence.

My coding history starts with the first SGI commit, on Dec 11, 2025, backed by industrial operations since 2015. The job descriptions ask for more time in software engineering and in AI in production. I will not cover that with adjectives: what I can show are dated deliveries, in the cases.

## What is still missing and the plan

| Gap | What I do | Evidence that goes on this site | Deadline |
|---|---|---|---|
| Agent frameworks, MCP and evals | Check the SGI Agent eval and publish it with numbers; a read-only MCP server over synthetic views; a note comparing the agent's own loop with LangGraph | Update to the "AI agents in operation" case and diary entries | Jan 7, 2027 (eval), Feb 6, 2027 (MCP), Mar 8, 2027 (comparison) |
| Managed cloud | Move the Pulse MQTT-to-Postgres collector, with synthetic data, to a managed cloud, with minimal IAM, secrets in a vault and Terraform; measure cost and latency | Diary entry with a public lab repository and the measured cost | Feb 6, 2027 |
| RAG with a vector store | RAG with pgvector over a public corpus, with a retrieval eval and cost per question | Diary entry with a public repository and numbers | Feb 6, 2027 |
| Data engineering | A dbt model over synthetic production data, with data tests in CI. Databricks and Spark stay declared as a gap | Diary entry with a public repository | Mar 8, 2027 |
| English | A 2-minute video in English presenting one case; interview simulations; a recognized proficiency certificate | Video at /en; a line under Education | Jan 7, 2027 (video), Mar 8, 2027 (certificate) |

This plan is an intention with a date, not a promise: each line only becomes "done" when the evidence is published in the diary.
