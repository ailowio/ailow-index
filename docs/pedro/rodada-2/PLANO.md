# Rodada 2 do pedro.ailow.com.br — plano e backlog (2026-12-08)

Orquestrador: Claude Opus 5.5. Execução: subagentes Claude Sonnet 5.5 (pedido do Pedro, 2026-12-08).
Branch única: `feat/pedro-rodada-2` (worktree `D:/apps/_wt-pedro-r2`), **um PR, um merge, um deploy** (item P09).
Autonomia: o orquestrador decide (memória "autonomia total" do ailow-index); Approve do deploy fica com o Pedro (L-0027).

## Fontes desta rodada

| Sigla | Fonte | Onde |
|---|---|---|
| P | Texto colado no chat (transcrição de áudio anterior, sem minutagem) | conversa de 2026-12-08 |
| T | Texto após a colagem (transcrição de áudio, sem minutagem) | conversa de 2026-12-08 |
| A | Áudio `WhatsApp Audio 2026-12-08 at 12.30.10` (2 min 45 s), AssemblyAI | `D:/apps/_scratch/audio-pedro-cv-2026-12-08/transcript.md` (local) |
| L | LinkedIn do Pedro, certificados e competências, lido pelo orquestrador | [`fontes-linkedin.md`](fontes-linkedin.md) |

## Gate de leitura (PROTOCOLO §1)

- **Tipo:** UI/front-end + conteúdo (feature) no 2º build (`src-pedro/`, ADR 010).
- **Tier:** A (site pessoal, falha = incômodo; continua `noindex`).
- **Regras:** CODE-*, TEST-01..08, UXM-* (mobile 360/390), DOC-*, CI-01; ADR 005 (zero terceiros antes do toque), ADR 006 (fatos com fonte), ADR 008 (mídia só pelo pacote da bancada), ADR 010; lições L-0006, L-0015, L-0017, L-0025, L-0026, L-0027, L-0058.
- **Checklists:** `harness/checklists/nova-feature.md`, `sessao-ia.md`.

## Backlog (nada fica de fora)

| ID | Fala (resumo) | Fonte | Decisão / como atender | Sessão |
|---|---|---|---|---|
| P01 | CV "curtinho", estilizar e melhorar | P | CV HTML redesenhado: cabeçalho com foto, resumo, competências em grupos, experiências com problema → solução → resultado, certificados, formação, idiomas | R1 (conteúdo) + R3 (UI) |
| P02 | Mostrar os certificados do LinkedIn | P, L | 10 certificados (emissor, mês/ano, competências) no CV, no PDF e na página `/cv`; prova = página de certificados do LinkedIn; sem código de credencial | R1 + R3 |
| P03 | Mostrar as tecnologias e **como** as uso | P | Cada tecnologia da stack ganha "como uso" e "onde está em produção" | R1 + R3 |
| P04 | "Como resolvi os problemas" é o mais importante | P | Formato problema → o que fiz → resultado (com número e prova) nas experiências do CV, na stack e no topo de cada case | R1 + R3 |
| P05 | 4 funções + base; o base contém tudo | P | `/cv` base = união de tudo (todas as experiências, todos os destaques, todas as competências, todos os certificados); as 4 variantes reordenam e cortam | R1 |
| P06 | Stack: mostrar de forma mais intuitiva | P | Stack em grupos (Back-end e dados, Front-end, IoT/firmware, IA e automação, Infra e entrega, Gestão e processo), cada item como cartão com nível, como uso, prova | R3 |
| P07 | Trajetória com timeline bonita, como no ailow.com.br | P | Linha do tempo vertical com marcadores, ano em destaque e prova por marco, reaproveitando o desenho da `/trajetoria` do apex (sem copiar a animação pesada se estourar o orçamento) | R3 |
| P08 | Mídias e palestras "zerada", sem evidência; usar os vídeos da bancada | P | `/midia` mostra a escada da Na TV (UFC → Record → Verdes Mares) + palestra Sindigráfica, com os vídeos já importados pela bancada (`public/midia/*`, `public/entrevistas/*`): player local, `preload="none"`, pôster e legenda | R3 |
| P09 | Um único PR, um merge, um deploy | P | Branch única; sub-sessões em worktrees integradas localmente | orquestrador |
| P10 | Estrutura como a do ailow.com.br: ícones (Diário, Trajetória, Na TV…); o que está na Na TV tem de constar no pedro | P | Navegação em grade de ícones de app (mesmo glifo 24×24 de traço do apex); Na TV vira parte da Mídia | R2 + R3 |
| T01 | Bloco de baixar CV / LinkedIn / e-mail desorganizado | T | Bloco de contato único: botão principal "Baixar CV (PDF)", depois LinkedIn, e-mail e WhatsApp? (só os que já existem: CV, LinkedIn, e-mail), com ícones, empilhado em 360 px | R2 |
| T02 | Consultoria no site | T | Revisão com olhar de contratante (R4) com achados e correções; relatório em `docs/pedro/rodada-2/revisao-contratante.md` | R4 |
| T03 | Texto não centralizado / não justificado; card do Ailow Cloud com texto num comprimento e o card noutro | T | Parágrafos longos com `text-align: justify` + `hyphens: auto` (o `lang` já está no `<html>`); bloco do topo centrado no celular; títulos dos cartões de prova sem sublinhado em bloco, ocupando a largura do cartão, com altura igual nos 3 | R2 |
| T04 | Versão do pedro.ailow no rodapé | T | Rodapé com `v{VERSAO}` (mesma fonte do apex, `src/config/versao.ts`) em todas as páginas PT e EN | R2 |
| T05 | Cases, CV, Stack, Diário, Trajetória, Mídia como ícones de aplicativo | T | Grade de 6 ícones (3 × 2 em 360 px), rótulo de uma palavra; nas páginas internas, faixa compacta com os mesmos ícones | R2 |
| T06 | Mobile, mesma diretriz do ailow.com.br | T | Tokens do apex (`src/styles/tokens.css`), quinas retas, Barlow Condensed nos títulos; verificação em 360/390 e nos 2 temas | R2–R4 |
| T07 | Objetivo: ser contratado; olhar de contratante | T | Revisão R4 + ordem da home: vídeo → quem sou e o que procuro → provas → como resolvo problemas → contato | R1–R4 |
| T08 | EN sumiu muita coisa; tem de ter o mesmo que o PT | T | Paridade total: toda rota PT tem rota EN (stack, trajetória, mídia, diário, para/automacao, para/produto, cv/*); mesmo menu; teste que compara os conjuntos de rotas | R1 (texto) + R3 (rotas) |
| T09 | Ícone de bandeira para trocar PT/EN | T | Seletor com bandeira SVG inline (Brasil / EUA), `aria-label` e `hreflang`; nada de emoji (Windows não desenha bandeira) | R2 |
| T10 | Aumentar as competências do CV (LinkedIn) | T, L | Competências em grupos, com as do LinkedIn (BPMN, mapeamento e automação de processos, Docker Swarm, Linux, PostgreSQL, React, JavaScript, formação de preços, gestão de custos, gestão comercial) somadas às provadas no repositório | R1 |
| T11 | Subagentes Sonnet, orquestrador Opus | T | `model: sonnet` em todas as sessões | orquestrador |
| A01 | [00:00] Gostou da separação Pedro × Ailow | A | Nada a mudar | — |
| A02 | [00:10] Vídeo 16:9 acima do topo, se apresentando | A | Quadro 16:9 como primeiro bloco da home (PT e EN), acima do h1 | R2 |
| A03 | [00:20] Roteiro do vídeo, gravado ainda hoje | A | `docs/pedro/rodada-2/roteiro-video-apresentacao.md`: 60–90 s, PT (e linha EN de legenda), cenas, falas, provas na tela, chamada final | R1 |
| A04 | [00:35] Posicionamento restrito ao chão de fábrica; Ailow Cloud é para lojistas | A | Headline nova, abrangente: "builder de produto" que leva sistemas da ideia à produção (indústria, varejo, operação), com IA; chão de fábrica vira exemplo, não fronteira | R1 |
| A05 | [01:05] "Sócio-gestor da Copel desde 2015 até hoje" pode ser barreira | A | Reenquadrar sem esconder: Copel = empresa da família onde aprendi operação e construí os sistemas; o topo diz o que procuro; o CV ordena por construção, não por cargo. Nenhum fato novo inventado (ver D-R03) | R1 |
| A06 | [01:35] Provas em 3 colunas, com ícone, Ailow Pulse (não "Elo Cloud"), SGI Copel; dizer o que é cada um | A | Cartões: Ailow Cloud (SaaS para lojistas), Ailow Pulse (IoT de produção), SGI Copel (ERP próprio); ícone, "o que é" em 1 linha, número e prova; 3 colunas a partir de 1024 px, empilhados no celular | R1 (texto) + R2 (UI) |
| A07 | [02:10] Placeholder do vídeo enquanto não existe | A | Quadro com a foto do Pedro como pôster, rótulo "Apresentação em vídeo" e sem player; exceção registrada (D-R04) | R2 |
| A08 | [02:15] Estilizar o fundo da página com referências externas | A | Pesquisa de 3–5 referências (portfólios de engenharia) registrada em `docs/pedro/rodada-2/referencias-fundo.md`; fundo só CSS (grade técnica sutil + brilho na cor da marca), nos 2 temas, sem imagem externa (ADR 005) | R2 |
| A09 | [02:30] Mostrar a imagem dele (pelo vídeo) | A | Foto já publicada (`public/pedro-foto/`) no pôster do vídeo e no cabeçalho do CV | R2 + R3 |

Contagem: 10 (P) + 11 (T) + 9 (A) = **30 itens**, todos com sessão ou justificativa.

## Decisões do orquestrador

- **D-R01 (T03):** parágrafo justificado com hifenização. Contraponto registrado: o WCAG 1.4.8 (AAA) desaconselha texto justificado; o alvo do site é AA, o axe não reprova, e o pedido do Pedro é explícito. Revisar se aparecerem "rios" visíveis em 360 px.
- **D-R02 (A04):** a headline deixa de dizer "chão de fábrica" no h1; a fábrica vira prova (Pulse, SGI) e o varejo entra (Cloud).
- **D-R03 (A05):** não se afirma disponibilidade, saída da Copel nem estrutura de gestão que não esteja escrita no repositório. O texto diz o que é fato (empresa da família; sistemas em uso pela equipe) e o que procuro. Pergunta registrada para o Pedro no relatório final: confirmar uma frase de disponibilidade.
- **D-R04 (A07):** o `CLAUDE.md` proíbe "episódio de vídeo a produzir" em conteúdo público. Exceção local (PROTOCOLO §7): só o quadro da home, pedido explícito do Pedro em 2026-12-08, site ainda `noindex`; revisão em 2026-12-15 ou quando o vídeo chegar pela bancada (ADR 008), o que vier primeiro.
- **D-R05 (P08):** os vídeos e pôsteres usados no pedro vêm dos arquivos já importados no apex (`public/midia`, `public/entrevistas`), copiados para o `dist-pedro` no build (sem duplicar no git). Nada de YouTube.
- **D-R06 (P02):** certificado sem código de credencial; a prova é a página pública de certificados do LinkedIn.

## Sessões

| Sessão | Escopo (arquivos) | Modelo | Depende de |
|---|---|---|---|
| R1 · Conteúdo e dados | `content/pedro/**` (PT e EN), `docs/pedro/rodada-2/roteiro-video-apresentacao.md`, esquemas em `src-pedro/conteudo/esquemas.ts` se faltar campo, testes de conteúdo | Sonnet | — |
| R2 · Casca e home | `src-pedro/layouts/`, `src-pedro/components/` (novos: grade de ícones, seletor de idioma, rodapé, vídeo), `src-pedro/styles/`, `src-pedro/components/paginas/Home.astro`, E2E da casca | Sonnet | — (paralela à R1, worktree própria) |
| R3 · Páginas | CV, Stack, Trajetória, Mídia, rotas EN que faltam, cópia de mídia no build | Sonnet | R1 + R2 integradas |
| R4 · QA e revisão de contratante | E2E 360/390/1440, paridade EN, Lighthouse, peso, `verify`, relatório de contratante e correções pequenas | Sonnet | R3 |
| Fechamento | diff, CHANGELOG/versão 1.20.0, PR, CI, merge delegado, Deploy até o Approve | Opus | R4 |

## Critérios de aceite (medidos por teste)

1. Toda rota PT do `dist-pedro` tem a equivalente EN e vice-versa (teste compara os conjuntos); o menu EN tem os mesmos 6 itens.
2. Rodapé com `v<versão do package.json>` em toda página (Vitest no build + E2E).
3. Seletor de idioma com SVG de bandeira, `aria-label` e `hreflang` em toda página.
4. Home: quadro de vídeo com razão 16:9 (±1 px) acima do h1; 3 cartões de prova com ícone, linha "o que é" e prova; em 1440 px os 3 têm o mesmo `top`; em 390 px empilhados.
5. CV base: 10 certificados; ≥ 25 competências em grupos; cada experiência com ≥ 3 itens problema → solução → resultado; PDF continua gerando (PT/EN).
6. Stack: cada item com nível, "como uso" e link de prova; agrupado.
7. Trajetória: linha do tempo com ≥ todos os marcos atuais, cada um com data.
8. Mídia: 4 registros + ≥ 3 vídeos locais com `preload="none"`, pôster e `<track>`; zero requisição a terceiros (E2E de rede).
9. Nenhuma rolagem horizontal em 360 px nos 2 temas (`scrollWidth ≤ clientWidth`) em toda rota PT/EN.
10. `npm run verify` verde; E2E dos projetos pedro e do apex verdes; Lighthouse pedro dentro do orçamento; os checks do CI verdes.
11. Headline sem "chão de fábrica" no h1 (PT) / "shop floor" (EN).
