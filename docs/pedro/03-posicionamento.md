# 03 · Posicionamento (Fase 4, conteúdo PT)

Escrito pelo subagente `pedro-conteudo` em 2026-12-08. Fontes: `content/pedro/evidence.json` (única fonte de fatos e números), entradas confirmadas do feed citadas por ele, `02-matriz-vagas.md`, `05-plano-lacunas.md`, `01-principios-fontes.md`. Princípios citados como `[Pnn · videoId@mm:ss]`. Texto em primeira pessoa, revisão do Pedro pendente.

## 1. Headline: 3 opções e a recomendada

Ideia central (SPEC §5, Fase 4): *builder que leva sistemas do chão de fábrica à produção, unindo operação industrial, software e IA*. Nenhuma opção usa "visionário", "apaixonado" nem "autodidata".

| # | Headline | Função + foco + termos buscados | Por quê |
|---|---|---|---|
| 1 (**recomendada**) | "Builder que leva sistemas do chão de fábrica à produção: Forward Deployed Engineer em Industrial IoT, software e IA" | Função: Forward Deployed Engineer. Foco: do chão de fábrica à produção. Termos: Industrial IoT, software, IA | Cumpre a fórmula função + foco + termos que o recrutador busca [P05 · DHHRO6TVrpw@01:20, xAwrRkocx30@09:11, 3BH2Rivzrl4@10:48]. Usa o nome global em inglês do cargo da família A, a prioridade 1 [P02 · 3BH2Rivzrl4@09:18, 5-fjeRAVmFQ@03:01]. Mantém a frase da SPEC, que é a profundidade de domínio (a fábrica) somada à largura de quem leva o sistema à produção, em forma de T [P07 · V0dNBme_8_Q@19:28; contradição C6]. |
| 2 | "AI Solutions e Industrial IoT, de dentro de uma fábrica desde 2015: software, sensores e agentes em produção" | Função: AI Solutions. Foco: dentro da fábrica. Termos: Industrial IoT, sensores, agentes | Aposta na permanência e na profundidade de domínio como diferencial [P20 · pWnZ5R9oXsc@14:02; P07 · N9tU7WvLGYI@11:19]. Perde a ideia "chão de fábrica à produção" e fica mais próxima das famílias B e D que da A. |
| 3 | "Builder de software, IoT e IA para a indústria: Postgres, MQTT, ESP32, TypeScript e agentes em produção" | Sem função declarada. Foco: indústria. Termos: tecnologias | Máxima densidade de termos para busca [P02 · V0dNBme_8_Q@02:56]. Mas lista de tecnologias é o que a fonte manda evitar em favor de domínio [P07] e não diz a função buscada [P05 · 5-fjeRAVmFQ@04:28]. |

**Recomendação: a opção 1**, com a subheadline "Sócio-gestor, Copel, 2015–atual · Fundador, Ailow, out/2025–atual · Fortaleza-CE" [P10 · 8fbJpHlTgnw@14:36; P20]. Ela está em `home.pt.md` e `cv.pt.md`. Ressalva honesta: "Forward Deployed Engineer" é a função-alvo, não um cargo já exercido; a frase "Builder que leva sistemas..." descreve o que faço e o cargo diz a função que procuro. Se o Pedro preferir não usar o título, a opção 2 mantém os termos sem o cargo.

Ordem das famílias na home e nos CTAs: A (FDE), B (IIoT), D (automação), C (produto), como no default A6 do `PLANO.md`.

## 2. Mapa case → evidências

| Case (slug) | Evidências (`id` do `evidence.json`) | Número que abre o case, com a fonte |
|---|---|---|
| `sgi-financeiro-nfe-conciliacao` | sgi-v1-0-0, sgi-modulos-v2-antd, sgi-financeiro-v2, sgi-nfe-brasil-nfe, sgi-cobranca-asaas-base-erp, sgi-conta-azul-oauth-outbox, sgi-conciliacao-c6, sgi-integracao-bancaria-homologada, sgi-estoque-ledger, sgi-ci-qualidade, sgi-modo-tablet, sgi-central-atendimento | v1.0.0 em 31/12/2025, três semanas após o primeiro commit (sgi-v1-0-0, feed #25); mais de 20 Edge Functions (sgi-nfe-brasil-nfe, feed #59) |
| `pulse-iot-industrial` | pulse-firmware-v1-0, pulse-firmware-v1-2-freertos, pulse-firmware-v1-3-v1-4, pulse-firmware-v1-5-buffer-flash, pulse-broker-mqtt-firmware-v1-6, pulse-firmware-v1-8, pulse-mvp-desmontado, pulse-subcontagem-firmware-v1-9, pulse-piloto-novo-fabrica, pulse-coletor-mqtt-postgres, pulse-v1-0-0, pulse-read-model-p95, pulse-rodadas-v1-1-a-v1-2-2, pulse-cadastro-maquinas-auditoria, gestao-nr10-nr12-quadro-de-comando | p95 de 400 a 480 ms para 155 a 222 ms (pulse-read-model-p95, feed #95); v1.0.0 cerca de 15 h após o primeiro commit (pulse-v1-0-0, feed #94) |
| `ailow-cloud-saas` | cloud-discovery-loja-piloto, cloud-api-fastify-rls-ci-seguranca, cloud-testes-k6-e2e-slo, cloud-rnf02-reprovado-tres-rodadas, cloud-v1-0-0-producao, cloud-v1-9-0-ondas, cloud-v1-10-0-produtos-modelagem, cloud-v1-13-0-rodada-48-melhorias, agentes-orquestracao-subagentes, formacao-fullcycle-4-0 | discovery 26 a 29/10/2026 e v1.0.0 em 13/11/2026 (feed #70 e #78); E2E de 135 e depois 138 cenários (feed #96); 48 itens (feed #104) |
| `agentes-ia-operacao` | agente-producao-telegram, agente-resumo-diario-n8n, agente-lina-whatsapp-rag, agentes-administrativos-pcp-n8n, agente-cotacionista-xgboost, agente-sgi-consulta-com-fonte, agentes-harness-publico, agentes-orquestracao-subagentes | agente no Telegram ativo desde 22/01/2026 (feed #33); resumo diário desde 03/07/2026 (feed #54) |
| `gestao-aquisicao-relayout` | gestao-socio-gestor-copel, gestao-aquisicao-concorrente, gestao-relayout-sebrae-senai, gestao-nr10-nr12-quadro-de-comando, formacao-fiec-iel-2025 | aquisição em nov/2024 (src/data/trajetoria.ts); layout com duas consultorias do Sebraetec (feed #48) |

As 3 provas da home: Ailow Cloud (`cloud-v1-0-0-producao`), Pulse (`pulse-read-model-p95`) e SGI NF-e (`sgi-nfe-brasil-nfe`). `evidencia` no frontmatter é o `id`; o número fica no `titulo` da prova.

## 3. Divergências tratadas (D-E03)

- SGI v1.0.0: usado dez/2025 (feed #25), não nov/2026 como na SPEC.
- Relayout: só "2025" (a SPEC diz mai/2025; a trajetória, 2025-07).
- OKR da FIEC: aparece como curso concluído em dez/2025 (feed #26), nunca como projeto entregue.
- Conta Azul: integração feita (OAuth 03/07/2026, outbox em setembro) e cortada em 20/10/2026 (feed #72).
- MBA FGV: o ano é `{{PREENCHER}}` no CV (D-E03); o texto do site e o LinkedIn divergem.
- Cloud: o cliente não é a Copel; o case nomeia só "loja piloto de moda íntima", sem o nome da empresa, pela regra de nome de cliente sem ok.

## 4. Checklist de princípios (itens do checklist de Conteúdo e de CV do `01-principios-fontes.md`)

**Conteúdo**

| Item | Estado | Onde |
|---|---|---|
| Home: headline com função e foco + termos buscados, sem "visionário", "apaixonado" nem "autodidata"; 3 provas com número verdadeiro e link para a evidência [P05, P01, P14] | Cumprido | `home.pt.md` (headline, 3 provas com `evidencia` e `rota`) |
| Situação atual e datas no topo da home e do CV [P10, P20] | Cumprido | `home.pt.md` (subheadline), `cv.pt.md` (títulos das experiências) |
| Cada case no formato da SPEC; resultado no início (X-Y-Z/STAR); seção "o que quebrou e como corrigi"; stack fecha o case [P01, P06, P13] | Cumprido | os 5 cases: linha "Em uma linha" com o resultado antes do primeiro H2; H2 na ordem Contexto a Stack |
| Case de agentes mostra arquitetura, troca de modelo, custo e plano B onde houver fato; onde faltar, `{{PREENCHER}}` [P08] | Cumprido | `agentes-ia-operacao.pt.md`: arquitetura descrita; troca de modelo, custo e plano B em `{{PREENCHER}}` (o feed #91 não os traz) |
| `/para/[familia]`: requisitos das vagas × evidência (forte/parcial/lacuna) + "o que ainda falta e o plano" [P02, P09] | Cumprido, com ressalva | `para/*.pt.md`. Família C: requisitos derivados da família, marcados "não confirmado em vaga" (nenhuma vaga lida). Em `automacao` e `produto` há linhas de plano que não estão em `05-plano-lacunas.md`, com data em `{{PREENCHER}}` |
| Cargos com nome global em inglês também no PT [P02] | Cumprido | headline, `para/*` (Forward Deployed Engineer, AI Solutions, Industrial IoT, Product Manager) |
| `/stack` com 10 a 15 tecnologias, cada uma com nível e link de prova [P07] | Cumprido | `stack.pt.json`: 15 itens com `nivel` e `evidencia` |
| Nenhuma frase genérica de soft skill solta [P12] | Cumprido | revisado em todos os arquivos; cada afirmação tem entrega ou data |
| "autodidata": no máximo 1 ocorrência, só na trajetória [regra 9] | Cumprido (0 ocorrências) | nenhum arquivo usa o termo |
| Inglês declarado exatamente como "intermediário-avançado" [C5] | Cumprido | `cv.pt.md`, `para/fde` (via evidência), matriz |
| Diário na visão "pedro" ligado como prova de trabalho assíncrono [P11] | Parcial | citado nos cases e nos planos como "entrada no diário"; a rota `/diario` é do builder (W6) |

**CV**

| Item | Estado | Onde |
|---|---|---|
| PDF com no máximo 2 páginas, coluna única, sem tabela, imagem nem foto [P04, C1] | Texto preparado para isso; a conferência é do PDF (W8) | `cv.pt.md`: sem tabela, 2 experiências de 3 bullets, linha "Tecnologias:" |
| Seções na ordem contato + headline → resumo → competências → experiência → formação + idiomas [P04] | Cumprido | `cv.pt.md`; `variantes.json` mantém a mesma ordem em A, B, C e D |
| Sem idade, endereço completo nem documento [P04] | Cumprido | só "Fortaleza-CE" |
| Cada experiência com até cerca de 3 bullets com entrega + número e uma linha "Tecnologias:" [P01, P02, P13] | Cumprido | `cv.pt.md` |
| Variantes só reordenam e mudam ênfase; mesmos fatos [P03] | Cumprido, com uma tensão | `cv/variantes.json` muda só `cases_destaque` e `resumo`. A ordem das seções não varia porque P04 fixa a ordem; se a EXECUTORA quiser variar a ordem das duas experiências por família, é decisão dela |

## Rodada 2 (2026-12-08): posicionamento abrangente

Pedido do Pedro (áudio de 12h30, itens A04 e A05): a headline "do chão de fábrica à produção" prende o site à indústria, e o Ailow Cloud é para lojistas; "sócio-gestor da Copel desde 2015 até hoje" pode soar como barreira. Decisões D-R02 e D-R03 do `rodada-2/PLANO.md`.

| # | Headline (PT) | Prós | Contras |
|---|---|---|---|
| 1 (**escolhida**) | "Builder de produto: levo software e IA da ideia à produção, na indústria e no varejo" | Abrange os três produtos (Cloud no varejo; Pulse e SGI na indústria); diz o que faço (produto, software, IA) e o ciclo inteiro; sem "chão de fábrica" | "Builder de produto" não é título de vaga; a função buscada fica no corpo ("Procuro funções de…") |
| 2 | "Engenheiro de produto e IA: do discovery ao deploy, para quem opera de verdade" | Usa termo de mercado ("engenheiro"); "do discovery ao deploy" é a história do Cloud | "Engenheiro" sugere cargo e formação que não tenho no papel; "para quem opera de verdade" soa a slogan |
| 3 | "Forward Deployed Engineer em software, IoT e IA, da fábrica ao varejo" | Mantém a função-alvo da família A na primeira linha | Fecha o site numa função só (as famílias B, C, D ficam abaixo) e "FDE" é cargo ainda não exercido |

Escolhida: a opção 1. EN: "Product builder: I take software and AI from idea to production, in industry and retail". A fábrica deixa de ser fronteira e vira prova: Pulse e SGI são os dois cartões industriais, o Cloud é o de varejo. Contraponto: um título genérico perde a busca por palavra-chave que a opção 3 ganharia; por isso o corpo da home e o resumo do CV dizem as quatro funções por extenso ("Procuro funções de Forward Deployed Engineer e AI Solutions, Industrial IoT, automação e IA aplicada e produto de ERP e back-office"), e o `/para/*` continua sendo a página que casa com cada vaga.

**Subheadline (A05):** "Fundador da Ailow desde out/2025 · Sócio-gestor da Copel, empresa da família, desde 2015, onde aprendi operação e construí os sistemas · Fortaleza-CE". A data de 2015 fica à vista; o texto diz o que é fato (empresa da família; sistemas que a equipe usa) e não afirma disponibilidade, saída da Copel nem estrutura de gestão (D-R03). Pergunta aberta ao Pedro: confirmar uma frase de disponibilidade, se quiser uma.

**Provas da home (A06):** três cartões com nome exato (Ailow Cloud, Ailow Pulse, SGI Copel), "o que é" em uma linha, um número que está na métrica da evidência (teste confere) e o glifo (`cloud`, `pulse`, `sgi`).

**CV (P01, P04, P05, T10):** o base é a união (30 competências em 5 grupos, 11 experiências em problema → o que fiz → resultado, 10 certificados com emissor e mês/ano, formação, mídia, idiomas); as variantes só trocam resumo e destaques.

## 5. Pendências de conteúdo (`{{PREENCHER}}`)

Contagem e descrição por arquivo estão no relatório da tarefa; todas aparecem como selo "pendente" no site e vão para `PENDENCIAS.md`.
