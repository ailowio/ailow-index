---
nome: "Pedro Fernandes"
headline: "Builder de produto: levo software e IA da ideia à produção na indústria e no comércio"
localizacao: "Fortaleza-CE"
linkedin: "https://www.linkedin.com/in/pedro-fernand/"
email: "pedrovictorfer@gmail.com"
site: "https://pedro.ailow.com.br"
---

## Resumo

Fundador da Ailow (out/2025–atual) e sócio-gestor da Copel, empresa da família, desde 2015. Levo produto de software e IA da ideia à produção na indústria e no comércio: Ailow Cloud, SaaS multiempresa para lojistas, com v1.0.0 em produção em 13/11/2026; Ailow Pulse, que conta a produção das máquinas, com p95 dos cartões de 400 a 480 ms reduzido para 155 a 222 ms; e o SGI, ERP próprio da fábrica, com NF-e própria. Em cada projeto conto o problema, o que fiz e o que quebrou pelo caminho. Procuro funções de Forward Deployed Engineer e AI Solutions, Industrial IoT, automação e IA aplicada e produto de ERP. Inglês intermediário-avançado.

## Competências

### Produto e software

Desenvolvimento de software · TypeScript · JavaScript · Node.js (Fastify) · React e Ant Design · APIs com contrato OpenAPI · Testes E2E e de carga (Playwright, k6) · CI/CD com GitHub Actions

### Dados e infraestrutura

PostgreSQL com RLS · Supabase e Edge Functions · Linux · Docker e Docker Swarm · Servidor virtual (VPS) e Traefik

### IoT industrial

Industrial IoT · MQTT (Mosquitto) · ESP32 e FreeRTOS · Python

### IA e automação

Soluções com IA · Agentes de IA com n8n · LLM e RAG · Automação de processos · Claude Code e Cursor com subagentes

### Processo, gestão e negócio

BPMN · Mapeamento de processos · Formação de preços · Gestão de custos · Gestão comercial · ERP, NF-e e conciliação bancária · Implantação junto ao cliente · Gestão ágil com OKR

## Experiência

### Fundador, Ailow, out/2025–atual

- **Problema:** tirar do papel um SaaS com um cliente que não é técnico e mantê-lo evoluindo no ritmo dos pedidos dele. **O que fiz:** discovery com a loja piloto de moda íntima (cerca de 111 minutos de conversa gravada e visita em 29/10/2026), PRD, API Fastify com RLS por empresa, CI de segurança e deploy por pipeline com aprovação humana. **Resultado:** Ailow Cloud v1.0.0 em produção em 13/11/2026; depois cinco versões (v1.9.0 a v1.13.0) em nove dias, com E2E de 138 cenários verdes no CI. ([case](/cases/ailow-cloud-saas))
- **Problema:** o p95 dos cartões de máquina do Pulse estava em 400 a 480 ms, acima da meta. **O que fiz:** sem mexer na meta, o worker passou a manter um read model dos cartões e, depois, os dados de saída passaram a vir prontos no cartão, com uma nova medição depois de cada mudança. **Resultado:** p95 de 155 a 222 ms. ([case](/cases/pulse-iot-industrial))
- **Problema:** subcontagem e reinício em loop do gateway ESP32 depois de dias no chão de fábrica, que o teste de bancada não pegou. **O que fiz:** comparei o código anterior com o novo, revisei o firmware e gravei a v1.9 nos dois gateways em 18/11/2026. **Resultado:** validação em campo desde 19/11/2026, ainda em andamento. ([case](/cases/pulse-iot-industrial))
- **Problema:** recriar o Pulse como produto próprio e multiempresa depois de um MVP de oito teares desmontado em 28/08/2026. **O que fiz:** especificação com as decisões fechadas, plano de 20 sessões, banco com RLS forçada, planta ao vivo e rodadas guiadas por uso em fábrica. **Resultado:** v1.0.0 cerca de 15 horas depois do primeiro commit do repositório novo, v1.2.2 em produção e 27 máquinas cadastradas com sensor em 01/12/2026. ([case](/cases/pulse-iot-industrial))
- **Problema:** levar IA para a rotina da fábrica sem o modelo inventar número. **O que fiz:** Agente de Produção no Telegram e resumo diário de gestão em n8n; Agente SGI de consulta somente leitura, em que o modelo não escreve SQL e todo número sai com fonte. **Resultado:** agente no Telegram ativo desde 22/01/2026 e resumo diário desde 03/07/2026; Agente SGI em validação. ([case](/cases/agentes-ia-operacao))
- **Problema:** código gerado por IA entrando sem revisão. **O que fiz:** publiquei o harness de engenharia que uso (regras, checklists, templates e onboarding) e trabalho com um orquestrador de no máximo dois subagentes por vez; cada tarefa é um PR com CI verde e eu reviso o diff. **Resultado:** repositório aberto desde 26/11/2026, com o merge sempre comigo. ([case](/cases/agentes-ia-operacao))

### Sócio-gestor, Copel (indústria gráfica e têxtil, empresa da família), 2015–atual

- **Problema:** emitir NF-e e cobrar dentro do próprio sistema, e não em ferramentas separadas. **O que fiz:** construí o SGI, o ERP da fábrica: NF-e pelo Brasil NFe com Edge Functions em Deno sobre Supabase, cobrança pelo Asaas e migração para a v2 módulo a módulo, em Ant Design. **Resultado:** v1.0.0 em 31/12/2025, três semanas depois do primeiro commit; NF-e própria com mais de 20 Edge Functions (ago/2026), com emissão em uso; dez módulos na v2. ([case](/cases/sgi-financeiro-nfe-conciliacao))
- **Problema:** conferir, na hora do recebimento, se o crédito existe no extrato do banco; o extrato real não tinha o formato que eu supunha (recarga de celular e boleto pago entrariam como dinheiro recebido). **O que fiz:** li o extrato real de produção, só leitura, corrigi o leitor e fixei o caso em teste com extrato anonimizado. **Resultado:** conferência do extrato C6 ao marcar o recebimento, com tolerância de um dia; integração bancária direta homologada em 19/11/2026, com a conciliação automática ainda em validação. ([case](/cases/sgi-financeiro-nfe-conciliacao))
- **Problema:** estoque desalinhado antes de um inventário: três estoques em paralelo e saídas manuais competindo com a baixa automática. **O que fiz:** diagnóstico (o ledger estava íntegro; o problema era o modelo operacional), ledger de porta única e conferência das 10 funções do banco que gravam no estoque. **Resultado:** lançamento direto fechado só depois dessa conferência (24/11/2026). ([case](/cases/sgi-financeiro-nfe-conciliacao))
- **Problema:** duas decisões difíceis de desfazer: comprar uma concorrente e mudar a função de cada galpão. **O que fiz:** estudo de viabilidade com o que aprendi no MBA da FGV; novo layout e gestão de processos com as consultorias do Sebraetec (Sebrae e SENAI). **Resultado:** concorrente adquirida em nov/2024; novo layout em 2025, com os dois galpões trocando de função e o mapeamento de processos como base que liga comercial, PCP, produção e dados. ([case](/cases/gestao-aquisicao-relayout))
- **Problema:** quadro de comando de uma máquina antiga com fiação sem padrão, botoeira falhando e manutenção baseada na memória do operador. **O que fiz:** reorganizei o painel em 25/05/2026, identifiquei toda a fiação e reposicionei a parada de emergência. **Resultado:** quadro nos princípios das NR-10 e NR-12, sem laudo nem certificação. ([case](/cases/gestao-aquisicao-relayout))

## Formação, certificados e idiomas

### Formação

- Administração, UFC, 2021.
- MBA em Gestão Empresarial, FGV, fev/2024–abr/2025.
- FullCycle 4.0: Projeto Final (Ailow Cloud) entregue em 16/11/2026.

### Certificados

- Formação FullCycle - Engenharia de Software, Geração Tech, nov/2026.
- Mapeamento de Processos e Automação Inteligente, IEL - Instituto Euvaldo Lodi, set/2026.
- Custos e Formação de Preços, IEL - Instituto Euvaldo Lodi, jul/2026.
- Desenvolvimento de Times Comerciais, IEL - Instituto Euvaldo Lodi (IEL/CE), jun/2026.
- Gestão Financeira para Gráficas - Finanças Estratégicas, Sebrae, jul/2025.
- Gestão Ágil com OKR, Sistema FIEC, dez/2025.
- Feira do Empreendedor e Siará Tech Summit 2025, Sebrae, out/2025.
- Workshop NR-1 - Riscos Psicossociais, Sistema FIEC, ago/2025.
- A Aplicação da Inteligência Artificial para Agilidade nas Gráficas, Sistema FIEC (IEL-CE), jul/2025.
- Inteligência Artificial Aplicada aos Negócios, Fundação Getulio Vargas, mai/2025.

Prova: [certificados no LinkedIn](https://www.linkedin.com/in/pedro-fernand/details/certifications/).

### Mídia e palestras

- Palestra no Sindigráfica-CE (29/04/2026); entrevista na TV Verdes Mares (12/02/2026); reportagem na TV Record (03/10/2025); programa Experiências Inspiradoras, da UFC (05/09/2025).

### Idiomas

- Inglês: intermediário-avançado.
