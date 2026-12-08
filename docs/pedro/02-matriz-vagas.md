# 02 · Matriz requisito × evidência (Fase 3)

Gerada pelo subagente `pedro-evidencias` em 2026-12-08. Fontes: requisitos literais em `docs/pedro/vagas/` (leitura de 2026-12-07), inventário `content/pedro/evidence.json` (61 itens, ids abaixo) e SPEC §1 a §3.

**Como ler.** Cobertura: **forte** = há evidência de produção ou entrega com prova (força 4 a 5, ou 3 quando a vaga pede só "experiência"); **parcial** = há evidência, mas incompleta, indireta ou de menor força (protótipo, validação, tecnologia equivalente); **lacuna** = o feed e os dados do site não mostram. Nesta matriz, "evidência" é o `id` do `evidence.json`; a prova de cada id (entrada `#NNN` do feed confirmado, URL pública ou dado do site) está lá. Nada aqui afirma além do que o inventário afirma.

**Alertas de divergência (decisão do Pedro, fora do escopo desta tarefa).**
1. SPEC §2 diz "SGI v1.0.0 em produção (nov/2026)", mas o feed #25 registra a tag v1.0.0 do SGI em 31/12/2025. O inventário usa o feed.
2. SPEC §1 e a trajetória do site dizem MBA FGV em 2023; o feed #5 (LinkedIn) registra fev/2024 a abr/2025. O inventário usa o feed e deixa o aviso na métrica.
3. SPEC §2 diz relayout com Sebrae e SENAI em mai/2025; `src/data/trajetoria.ts` registra 2025-07 e o feed #48 registra a visita de 01/06/2026. O inventário usa a trajetória (2025-07).
4. SPEC §2 diz "projeto de OKR para a FIEC"; o feed #26 registra um curso de Gestão Ágil com OKR da FIEC. O projeto entra só como `prova: spec:§2`, força 2.
5. O SGI cortou a integração com o Conta Azul na release 2.425.2 (feed #72); a integração aparece como `descontinuado`. SPEC §2 a lista como integração ativa.

**Inglês.** "Intermediário-avançado" é declaração do Pedro (SPEC §1), sem teste nem certificado no repositório (`formacao-ingles-intermediario-avancado`, força 2).

---

## A · Forward Deployed Engineer / AI Solutions

### A1 · NextLink Labs, Forward Deployed Engineer (AI), Brazil
Fonte: `docs/pedro/vagas/a-nextlink.md` (vaga removida em 09/07/2026; texto ainda na página). Slyng e Truelogic: sem descrição lida, fora desta tabela.

| Requisito (literal) | Cobertura | Evidências |
|---|---|---|
| 3 a 5 anos em engenharia de software, com pelo menos 1 ano com IA/ML ou LLM em produção | lacuna | `sgi-v1-0-0` (primeiro commit do SGI em 11/12/2025, feed #20, é o início do código no feed); `agente-producao-telegram` (agente de IA ativo desde 01/2026) |
| Python forte | parcial | `agente-cotacionista-xgboost`, `pulse-coletor-mqtt-postgres` (Python usado, sem evidência de uso como linguagem principal em produção) |
| Ao menos um entre TypeScript/JavaScript, Go ou Java | forte | `cloud-api-fastify-rls-ci-seguranca`, `sgi-modulos-v2-antd`, `sgi-ci-qualidade` |
| Experiência prática com APIs de LLM (Anthropic, OpenAI, Azure OpenAI, AWS Bedrock etc.) | parcial | `agente-sgi-consulta-com-fonte` (OpenAI, em validação, eval pendente), `agente-lina-whatsapp-rag` |
| Ao menos uma ferramenta de engenharia de dados: dbt, Airflow, Dagster, Snowflake, BigQuery ou Databricks | lacuna | nenhuma; o dado fica em Postgres/Supabase (`pulse-v1-0-0`, `sgi-estoque-ledger`) |
| RAG, modelos de embedding e ao menos um vector store (pgvector, Pinecone, Weaviate, OpenSearch etc.) | parcial | `agente-lina-whatsapp-rag` (RAG alimentado por arquivos do Drive; sem embedding nem vector store registrados) |
| Uma nuvem (AWS, Azure ou GCP), com deploy de containers e gestão de secrets/IAM | parcial | `cloud-v1-0-0-producao` (containers em Docker Swarm e Traefik em servidor próprio), `cloud-api-fastify-rls-ci-seguranca` (gitleaks); nuvem gerenciada e IAM: sem evidência |
| Testes, instrumentação e observabilidade | forte | `cloud-testes-k6-e2e-slo`, `pulse-read-model-p95`, `cloud-v1-9-0-ondas` |
| Apresentar a públicos técnicos e não técnicos; perfil voltado ao cliente | forte | `cloud-discovery-loja-piloto`, `midia-palestra-sindigrafica`, `midia-tv-record` |
| Inglês forte, escrito e falado | parcial | `formacao-ingles-intermediario-avancado` (declarado, sem comprovante) |
| *Diferencial:* consultoria, agência ou papel forward-deployed / solutions engineering | parcial | `cloud-discovery-loja-piloto`, `pulse-piloto-novo-fabrica` (trabalho de campo com cliente e fábrica; sem cargo de FDE) |
| *Diferencial:* frameworks de agentes (Claude Agent SDK, AWS Strands etc.) e MCP | lacuna | `agentes-orquestracao-subagentes` mostra uso de Claude Code como ferramenta de trabalho, não construção com SDK ou MCP |
| *Diferencial:* prompt engineering, frameworks de evals, saídas estruturadas | parcial | `agente-sgi-consulta-com-fonte` (verificador de números, consulta tipada; resultado do eval pendente), `formacao-no-code-startup` |
| *Diferencial:* IaC (Terraform, Pulumi, CDK) e CI/CD | parcial | CI/CD: `sgi-ci-qualidade`, `site-lighthouse-ci-orcamento`, `cloud-api-fastify-rls-ci-seguranca`; IaC (Terraform etc.): sem evidência |
| *Diferencial:* setores regulados (financeiro, saúde) | parcial | `sgi-nfe-brasil-nfe`, `sgi-conciliacao-c6` (fiscal e financeiro; não é setor regulado no sentido da vaga) |
| *Diferencial:* open source ou conteúdo técnico sobre IA aplicada | forte | `agentes-harness-publico` (repositório aberto), `cloud-api-fastify-rls-ci-seguranca` (repositório público) |

### A2 · CI&T, Senior Forward Deployed Engineer (AI & Data), Brazil
Fonte: `docs/pedro/vagas/a-ciandt.md`. Descrição completa.

| Requisito (literal) | Cobertura | Evidências |
|---|---|---|
| Engenharia de software ou dados com histórico de levar soluções à produção | forte | `cloud-v1-0-0-producao`, `pulse-v1-0-0`, `sgi-nfe-brasil-nfe` |
| Experiência com cliente: discovery, gestão de expectativas, apresentação a stakeholders | forte | `cloud-discovery-loja-piloto`, `cloud-v1-9-0-ondas`, `cloud-v1-13-0-rodada-48-melhorias` |
| IA generativa em produção (RAG, agentes), de preferência em Databricks | parcial | agentes em produção no n8n: `agente-producao-telegram`, `agente-resumo-diario-n8n`; RAG: `agente-lina-whatsapp-rag`; Databricks: sem evidência |
| Spark e Databricks em produção (PySpark, Spark SQL, Delta Lake, medallion, Unity Catalog, Workflows/Jobs, tuning) | lacuna | nenhuma |
| Python e SQL fortes, modelagem relacional; ao menos um NoSQL (Cosmos DB, MongoDB ou Redis) | parcial | SQL e modelagem: `sgi-estoque-ledger`, `pulse-v1-0-0`, `pulse-cadastro-maquinas-auditoria`; Python: parcial (ver NextLink); NoSQL: sem evidência |
| APIs de produção (FastAPI, .NET ou Node.js) e algum front-end moderno (de preferência React) | forte | `cloud-api-fastify-rls-ci-seguranca` (Node/Fastify), `sgi-modulos-v2-antd` (React) |
| Azure em produção (ADLS Gen2, Key Vault, Managed Identity, Entra ID, Data Factory, Azure Monitor) | lacuna | nenhuma |
| Azure DevOps ou equivalente: PRs, pipelines YAML multi-stage, backlog | forte | GitHub Actions e PRs com CI verde: `agentes-orquestracao-subagentes`, `cloud-v1-13-0-rodada-48-melhorias`, `site-lighthouse-ci-orcamento` (equivalência com Azure DevOps é leitura nossa da cláusula "ou equivalente") |
| Cultura de qualidade: testes automatizados, expectativas de qualidade de dados, code review, CI/CD | forte | `sgi-ci-qualidade`, `cloud-testes-k6-e2e-slo`, `site-lighthouse-ci-orcamento`; qualidade de dados como prática nomeada: sem evidência |
| Uso diário de ferramentas de código com IA (Claude Code, Cursor ou Copilot) | forte | `agentes-orquestracao-subagentes`, `agentes-harness-publico` |
| Escrita clara: documentos de design, ADRs, status updates | forte | `cloud-v1-10-0-produtos-modelagem` (ADR), `pulse-rodadas-v1-1-a-v1-2-2` (ADRs 011 a 013), `agentes-harness-publico` |
| Inglês fluente, falado e escrito | lacuna | `formacao-ingles-intermediario-avancado` (o nível declarado é menor que "fluente") |
| *Diferencial:* React com TypeScript ou .NET com C#, micro frontends, SSO | parcial | React/TS: `sgi-modulos-v2-antd`, `cloud-v1-10-0-produtos-modelagem`; micro frontends e SSO: sem evidência |
| *Diferencial:* Genie e Databricks Apps; dbt; IaC (Bicep ou Terraform); Structured Streaming e Event Hubs | lacuna | nenhuma |
| *Diferencial:* GenAI fora do Databricks: LangGraph, LangChain, Semantic Kernel, Azure AI Foundry, MCP | lacuna | nenhuma (agentes em n8n e consulta tipada sobre OpenAI, ver `agente-sgi-consulta-com-fonte`) |
| *Diferencial:* Docker, Kubernetes (AKS), OpenTelemetry; OAuth 2.0, OpenID Connect, LGPD, GDPR | parcial | Docker: `cloud-v1-0-0-producao`; OAuth 2.0 (como cliente da API): `sgi-conta-azul-oauth-outbox`; Kubernetes, OpenTelemetry, OIDC, LGPD/GDPR: sem evidência |
| *Diferencial:* certificações Databricks ou Azure data/AI; consultoria ou customer success | parcial | consultoria/campo: `cloud-discovery-loja-piloto`; certificações: sem evidência |

---

## B · IIoT / Indústria 4.0

### B1 · PackIOT, IIoT Engineer
Fonte: `docs/pedro/vagas/b-packiot.md`. Júnior a pleno (1 a 2 anos). Tractian: sem descrição lida (HTTP 307), fora desta tabela.

| Requisito (literal) | Cobertura | Evidências |
|---|---|---|
| Bacharelado em Ciência da Computação, Engenharia ou área relacionada | lacuna | `formacao-ufc-administracao` (Administração, UFC 2021) não é área relacionada pelo texto da vaga |
| Python | parcial | `pulse-coletor-mqtt-postgres` |
| MQTT | forte | `pulse-broker-mqtt-firmware-v1-6`, `pulse-firmware-v1-8`, `pulse-coletor-mqtt-postgres`, `pulse-v1-0-0` |
| SCADA ou plataformas IIoT | parcial | `pulse-v1-0-0` (plataforma IIoT própria em produção: planta ao vivo, estados, relatórios); SCADA: sem evidência |
| SQL e bancos de dados | forte | `pulse-v1-0-0`, `pulse-cadastro-maquinas-auditoria`, `sgi-estoque-ledger` |
| Inglês intermediário a avançado | parcial | `formacao-ingles-intermediario-avancado` (nível declarado coincide com a vaga; sem comprovante) |
| *Diferencial:* nuvem, em especial AWS | lacuna | nenhuma (servidor próprio Linux: `pulse-broker-mqtt-firmware-v1-6`) |
| *Diferencial:* DevOps para OT, containers e Linux | forte | `pulse-coletor-mqtt-postgres` (Docker), `pulse-v1-0-0` (Docker Swarm, deploy por SSH com backup), `pulse-broker-mqtt-firmware-v1-6` |
| *Diferencial:* bancos de séries temporais e/ou historiadores | parcial | `pulse-v1-0-0` (camada bruta particionada em Postgres; sem banco de séries temporais dedicado nem historiador) |
| *Citado nas responsabilidades:* MES, Unified Namespace | parcial | MES (sentido amplo): `pulse-read-model-p95`, `pulse-rodadas-v1-1-a-v1-2-2` (estados e paradas de máquina); Unified Namespace: sem evidência |
| *Contexto de campo (não é requisito literal):* firmware embarcado | forte | `pulse-firmware-v1-2-freertos`, `pulse-firmware-v1-5-buffer-flash`, `pulse-firmware-v1-8`; falhas como ativo: `pulse-mvp-desmontado`, `pulse-subcontagem-firmware-v1-9` |

---

## C · Produto (PM de ERP / back-office)

**Nenhuma descrição de vaga da família C foi lida** (PM ERP Platform: agregador sem texto; Arco PM ERP: vaga não encontrada). Os requisitos abaixo **não vêm de vaga**: derivam só da definição da família na SPEC §3 ("PM de ERP / back-office") e estão todos **não confirmados em vaga**. Servem de rascunho até o Pedro entregar as descrições (ver `PENDENCIAS.md`).

| Requisito (derivado da família, não confirmado em vaga) | Cobertura | Evidências |
|---|---|---|
| Domínio de ERP e back-office: financeiro, fiscal, estoque, produção (não confirmado em vaga) | forte | `sgi-nfe-brasil-nfe`, `sgi-financeiro-v2`, `sgi-estoque-ledger`, `sgi-conciliacao-c6`, `sgi-cobranca-asaas-base-erp` |
| Discovery com usuários e clientes (não confirmado em vaga) | forte | `cloud-discovery-loja-piloto`, `cloud-v1-9-0-ondas` |
| Evolução de produto por rodadas e priorização de backlog de pedidos (não confirmado em vaga) | forte | `cloud-v1-10-0-produtos-modelagem`, `cloud-v1-13-0-rodada-48-melhorias`, `pulse-rodadas-v1-1-a-v1-2-2` |
| Documentação de requisitos e decisões (PRD, ADR) (não confirmado em vaga) | forte | `cloud-discovery-loja-piloto`, `cloud-v1-10-0-produtos-modelagem` |
| Integração com sistemas externos e ecossistema de parceiros (não confirmado em vaga) | forte | `sgi-nfe-brasil-nfe`, `sgi-cobranca-asaas-base-erp`, `sgi-central-atendimento`; falha como ativo: `sgi-conta-azul-oauth-outbox` |
| Gestão de stakeholders e comunicação com a operação (não confirmado em vaga) | parcial | `gestao-relayout-sebrae-senai`, `gestao-aquisicao-concorrente` (relato), `midia-palestra-sindigrafica` |
| Métricas de produto e análise de uso (não confirmado em vaga) | parcial | `pulse-read-model-p95`, `site-lighthouse-ci-orcamento` (métricas técnicas); uso e adoção de produto: sem evidência (várias métricas ficam `{{PREENCHER}}`) |
| Experiência formal com o cargo de Product Manager (não confirmado em vaga) | lacuna | nenhuma; papel de dono de produto aparece como sócio-gestor (`gestao-socio-gestor-copel`) e fundador (`gestao-fundacao-ailow`) |
| Gestão de processos e custos (não confirmado em vaga) | parcial | `formacao-iel-ceara-2026`, `formacao-fgv-mba` (formação, força 1) |

---

## D · Automação e IA aplicada

### D1 · Adapta, Automations Developer
Fonte: `docs/pedro/vagas/d-adapta.md` (só a página 1 de 7 do formulário). Vertere AI e Impulsamos: sem descrição lida, fora desta tabela.

| Requisito (literal) | Cobertura | Evidências |
|---|---|---|
| Experiência comprovada em n8n com workflows rodando em produção | forte | `agente-producao-telegram`, `agente-resumo-diario-n8n` (fluxos ativos), `agentes-administrativos-pcp-n8n` |
| Experiência comprovada com bancos de dados (majoritariamente Postgres) em produção | forte | `pulse-v1-0-0`, `cloud-api-fastify-rls-ci-seguranca`, `sgi-estoque-ledger` |
| Experiência comprovada com agentes de IA rodando em produção | forte | `agente-producao-telegram` (ativo desde 22/01/2026); `agente-resumo-diario-n8n` |
| *Responsabilidade:* integrar APIs, bancos de dados e serviços externos | forte | `sgi-nfe-brasil-nfe`, `sgi-cobranca-asaas-base-erp`, `sgi-central-atendimento` |
| *Responsabilidade:* construir micro-sistemas e MVPs internos | forte | `pulse-v1-0-0`, `cloud-v1-0-0-producao`, `sgi-modo-tablet` |
| *Responsabilidade:* criar agentes de IA; testar, refatorar e documentar workflows | parcial | agentes: `agente-sgi-consulta-com-fonte`, `agentes-administrativos-pcp-n8n`; teste, refatoração e documentação de workflows n8n: sem evidência específica |

---

## Lacunas consolidadas

Contagem sobre as 4 vagas com requisitos lidos (NextLink, CI&T, PackIOT, Adapta); a família C não entra na contagem (sem vaga lida). "Lacuna" aqui inclui cobertura parcial em que falta o núcleo do requisito.

| # | Lacuna | Em quantas vagas | Família | Situação |
|---|---|---|---|---|
| 1 | Nuvem gerenciada (AWS, Azure, GCP), com IAM e secrets | 3 (NextLink, CI&T, PackIOT como diferencial) | A, B | parcial: containers em servidor próprio; sem nuvem gerenciada |
| 2 | Engenharia de dados e Databricks/Spark/dbt | 2 (NextLink, CI&T) | A | lacuna total |
| 3 | Frameworks de agentes e MCP (Agent SDK, LangGraph, Semantic Kernel) | 2 (NextLink, CI&T) | A | lacuna; só uso de Claude Code como ferramenta |
| 4 | Inglês fluente e comprovante de nível | 2 (NextLink, CI&T) | A | declarado intermediário-avançado, sem teste |
| 5 | Tempo de engenharia de software (3 a 5 anos / sênior) | 2 (NextLink, CI&T) | A | o feed mostra código desde 12/2025 |
| 6 | IaC (Terraform, Pulumi, CDK, Bicep) | 2 (NextLink, CI&T) | A | lacuna |
| 7 | RAG com embeddings e vector store | 1 (NextLink) | A | parcial: RAG da LINA sem vector store registrado |
| 8 | APIs de LLM (Anthropic, OpenAI etc.) em produção com prova de resultado | 1 (NextLink) | A | parcial: Agente SGI em validação, eval pendente |
| 9 | Kubernetes, OpenTelemetry, OIDC, LGPD/GDPR, micro frontends, SSO | 1 (CI&T) | A | lacuna |
| 10 | NoSQL (Redis, MongoDB, Cosmos DB) | 1 (CI&T) | A | lacuna |
| 11 | Certificações (Databricks, Azure) | 1 (CI&T) | A | lacuna |
| 12 | Diploma em Computação ou Engenharia | 1 (PackIOT) | B | lacuna (Administração) |
| 13 | SCADA, Unified Namespace, banco de séries temporais e historiador | 1 (PackIOT) | B | parcial: plataforma IIoT própria; sem SCADA nem UNS |
| 14 | Python como linguagem principal | 2 (NextLink, PackIOT) | A, B | parcial |
| 15 | Cargo formal de Product Manager | 0 vagas lidas (família C, não confirmado) | C | lacuna |
| 16 | Métricas de uso e adoção de produto | 0 vagas lidas (família C, não confirmado) | C | parcial; várias métricas ficam `{{PREENCHER}}` |

Métricas ainda `{{PREENCHER}}` no inventário (12): ver `PENDENCIAS.md`; as de maior peso para as vagas são a conferência da v1.9 do firmware, o eval do Agente SGI, o volume de uso dos agentes n8n e o número de máquinas com sensor.

## Requisitos fortes por família (o que vai para `/para/[familia]`)

**A · Forward Deployed Engineer / AI Solutions** (`/para/fde`)
- Levar solução à produção com cliente: `cloud-v1-0-0-producao`, `pulse-v1-0-0`, `sgi-nfe-brasil-nfe`.
- Discovery e relação com cliente: `cloud-discovery-loja-piloto`, `cloud-v1-9-0-ondas`.
- TypeScript/Node/React em produção: `cloud-api-fastify-rls-ci-seguranca`, `sgi-modulos-v2-antd`.
- Testes, CI/CD e observabilidade: `cloud-testes-k6-e2e-slo`, `site-lighthouse-ci-orcamento`, `sgi-ci-qualidade`.
- Ferramentas de código com IA no dia a dia, escrita técnica e ADRs: `agentes-orquestracao-subagentes`, `agentes-harness-publico`, `cloud-v1-10-0-produtos-modelagem`.
- Falhas como ativo: `cloud-rnf02-reprovado-tres-rodadas`, `pulse-subcontagem-firmware-v1-9`, `pulse-mvp-desmontado`.
- Comunicação com públicos técnicos e não técnicos: `midia-palestra-sindigrafica`, `midia-tv-record`.

**B · IIoT / Indústria 4.0** (`/para/iiot`)
- MQTT do sensor ao banco: `pulse-broker-mqtt-firmware-v1-6`, `pulse-firmware-v1-8`, `pulse-coletor-mqtt-postgres`, `pulse-v1-0-0`.
- Firmware embarcado (ESP32, FreeRTOS, buffer em flash): `pulse-firmware-v1-2-freertos`, `pulse-firmware-v1-5-buffer-flash`.
- SQL e Postgres em produção; Linux e containers: `pulse-v1-0-0`, `pulse-cadastro-maquinas-auditoria`.
- Desempenho medido: `pulse-read-model-p95`.
- Campo e segurança industrial: `gestao-nr10-nr12-quadro-de-comando` (sem laudo), `pulse-piloto-novo-fabrica`.
- Falhas como ativo: `pulse-mvp-desmontado`, `pulse-subcontagem-firmware-v1-9`.

**C · Produto (PM de ERP / back-office)** (`/para/produto`, requisitos ainda não confirmados em vaga)
- Domínio de ERP: `sgi-nfe-brasil-nfe`, `sgi-financeiro-v2`, `sgi-estoque-ledger`, `sgi-conciliacao-c6`.
- Discovery e evolução por rodadas: `cloud-discovery-loja-piloto`, `cloud-v1-13-0-rodada-48-melhorias`.
- Integrações e documentação de decisão (ADR): `sgi-cobranca-asaas-base-erp`, `cloud-v1-10-0-produtos-modelagem`.

**D · Automação e IA aplicada** (`/para/automacao`)
- n8n em produção: `agente-producao-telegram`, `agente-resumo-diario-n8n`.
- Postgres em produção: `pulse-v1-0-0`, `cloud-api-fastify-rls-ci-seguranca`.
- Agentes de IA em operação: `agente-producao-telegram`, `agente-resumo-diario-n8n`.
- Integração de APIs e MVPs internos: `sgi-nfe-brasil-nfe`, `sgi-central-atendimento`, `pulse-v1-0-0`.
