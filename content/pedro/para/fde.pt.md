---
familia: "fde"
titulo: "Forward Deployed Engineer / AI Solutions"
por_que_eu:
  - "Levo sistemas à produção com cliente real: Ailow Cloud com discovery em 26 a 29/10/2026 e v1.0.0 em produção em 13/11/2026; Pulse v1.0.0 cerca de 15 horas depois do primeiro commit do repositório novo; o Cloud foi implantado de forma definitiva na loja piloto em 09/12/2026."
  - "Diagnostico em campo e conto o que quebrou: subcontagem e reinício em loop do firmware, RNF-02 reprovado em três rodadas, MVP de oito teares desmontado."
  - "Uso IA no desenvolvimento e em produto, com revisão: cinco versões do Cloud (v1.9.0 a v1.13.0) em nove dias, com CI verde em cada PR; harness de engenharia em repositório aberto."
requisitos:
  - requisito: "Levar soluções à produção, com histórico (engenharia de software)"
    cobertura: "forte"
    evidencias: ["cloud-v1-0-0-producao", "pulse-v1-0-0", "sgi-nfe-brasil-nfe"]
  - requisito: "Experiência com cliente: discovery, gestão de expectativas, apresentação a públicos técnicos e não técnicos"
    cobertura: "forte"
    evidencias: ["cloud-discovery-loja-piloto", "cloud-v1-9-0-ondas", "midia-palestra-sindigrafica"]
  - requisito: "TypeScript/JavaScript (ao menos uma entre TypeScript, JavaScript, Go ou Java) e API em Node.js"
    cobertura: "forte"
    evidencias: ["cloud-api-fastify-rls-ci-seguranca", "sgi-modulos-v2-antd", "sgi-ci-qualidade"]
  - requisito: "Testes, instrumentação, observabilidade, CI/CD e code review"
    cobertura: "forte"
    evidencias: ["cloud-testes-k6-e2e-slo", "pulse-read-model-p95", "site-lighthouse-ci-orcamento"]
  - requisito: "Uso diário de ferramentas de código com IA (Claude Code, Cursor, Copilot)"
    cobertura: "forte"
    evidencias: ["agentes-orquestracao-subagentes", "agentes-harness-publico"]
  - requisito: "Escrita técnica clara: documentos de design, ADRs, status updates"
    cobertura: "forte"
    evidencias: ["cloud-v1-10-0-produtos-modelagem", "pulse-rodadas-v1-1-a-v1-2-2", "agentes-harness-publico"]
  - requisito: "Agentes de IA e RAG em produção"
    cobertura: "parcial"
    evidencias: ["agente-producao-telegram", "agente-resumo-diario-n8n", "agente-lina-whatsapp-rag"]
  - requisito: "APIs de LLM (Anthropic, OpenAI e outras), prompt engineering e evals"
    cobertura: "parcial"
    evidencias: ["agente-sgi-consulta-com-fonte", "formacao-no-code-startup"]
  - requisito: "Python forte e SQL, modelagem relacional"
    cobertura: "parcial"
    evidencias: ["pulse-coletor-mqtt-postgres", "sgi-estoque-ledger", "pulse-cadastro-maquinas-auditoria"]
  - requisito: "Nuvem gerenciada (AWS, Azure ou GCP), com containers e gestão de secrets/IAM"
    cobertura: "parcial"
    evidencias: ["cloud-v1-0-0-producao", "cloud-api-fastify-rls-ci-seguranca"]
  - requisito: "Inglês forte, escrito e falado"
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

Forward Deployed Engineer é o trabalho que faço: ir ao cliente, entender o processo, escrever o sistema, colocá-lo em produção e continuar ao lado dele. Os requisitos acima vêm das descrições de vagas de Forward Deployed Engineer (AI) e Senior Forward Deployed Engineer (AI & Data) que li; a coluna de cobertura diz o que é forte, parcial ou lacuna, e cada item aponta para a evidência.

Meu histórico em código começa com o primeiro commit do SGI, em 11/12/2025, apoiado em operação industrial desde 2015. As vagas pedem mais tempo de engenharia de software e de IA em produção. Não vou cobrir isso com adjetivo: o que posso mostrar são entregas datadas, nos cases.

## O que ainda falta e o plano

| Lacuna | O que faço | Evidência que vai para este site | Prazo |
|---|---|---|---|
| Frameworks de agentes, MCP e evals | Conferir o eval do Agente SGI e publicar com números; um servidor MCP somente leitura sobre views sintéticas; uma nota comparando o laço próprio do agente com LangGraph | Atualização do case "Agentes de IA em operação" e entradas no diário | 07/01/2027 (eval), 06/02/2027 (MCP), 08/03/2027 (comparação) |
| Nuvem gerenciada | Levar o coletor MQTT para Postgres do Pulse, com dados sintéticos, para uma nuvem gerenciada, com IAM mínimo, segredo no cofre e Terraform; medir custo e latência | Entrada no diário com repositório público de laboratório e o custo medido | 06/02/2027 |
| RAG com vector store | RAG com pgvector sobre um corpus público, com eval de recuperação e custo por pergunta | Entrada no diário com repositório público e números | 06/02/2027 |
| Engenharia de dados | Modelo dbt sobre dados sintéticos de produção, com testes de dados no CI. Databricks e Spark ficam declarados como lacuna | Entrada no diário com repositório público | 08/03/2027 |
| Inglês | Vídeo de 2 minutos em inglês apresentando um case; simulações de entrevista; certificado de proficiência reconhecido | Vídeo em /en; linha em Formação | 07/01/2027 (vídeo), 08/03/2027 (certificado) |

Este plano é uma intenção com data, não uma promessa: cada linha só vira "feito" quando a evidência estiver publicada no diário.
