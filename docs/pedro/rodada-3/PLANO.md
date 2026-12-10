# Rodada 3 do pedro.ailow.com.br: plano e backlog (2026-12-10)

Orquestrador: Claude Opus 5.5. Execução: subagentes (Opus nas sessões de UI, Sonnet nas de dados/conteúdo/infra), no máximo 2 em paralelo.
Branch de integração: `feat/pedro-rodada-3` (worktree `D:/apps/_wt-pedro-r3`); cada sessão numa worktree e branch próprias, integradas localmente. **Um PR, um merge, um deploy** (o mesmo modelo da rodada 2).
Autonomia: o Pedro está ausente e delegou tudo ("você tem liberdade para fazer os PRs, os merges, tudo"; "não irei estar disponível para decidir nada, finalize até o Approve do deploy"). O Approve continua com ele (L-0027).

## Fontes desta rodada

| Sigla | Fonte | Onde |
|---|---|---|
| Q | Áudio "Aprimoramentos Pedro ailow" (15 min 25 s), AssemblyAI, minuto estimado pela posição da palavra | `D:/apps/_scratch/aprimoramentos-pedro-2026-12-10/transcript.md` (local) |
| C | Mensagem do chat de 2026-12-10: vídeo A03 v5 + legendas PT/EN; lista de peças aprovadas da bancada | conversa |

## Gate de leitura (PROTOCOLO §1)

- **Tipo:** UI/front-end + conteúdo no 2º build (`src-pedro/`, ADR 010); mídia longa (mudança de imagem/Dockerfile e nova interface de armazenamento → `release` + `auditoria`); conteúdo do feed (ADR 002).
- **Tier:** A (site pessoal, `noindex`; falha = incômodo).
- **Regras:** CODE-*, TEST-01..08, UXM-* (360/390 px), DOC-*, CI-01, SEC-05, OPS-04/05, AUD-24/60..69/90; ADR 002, 005, 006, 008, 010; lições L-0002, L-0006, L-0012, L-0015, L-0017, L-0024, L-0025, L-0026, L-0027, L-0031, L-0055, L-0056, L-0058.
- **Checklists:** `harness/checklists/nova-feature.md`, `release.md`, `auditoria.md`, `sessao-ia.md`.

## Backlog (nada fica de fora)

| ID | Min | Fala (resumo) | Decisão / como atender | Sessão |
|---|---|---|---|---|
| Q01 | 00:09 | O pedro.ailow tem de ser PWA, com as diretrizes do Pulse e do Cloud | Manifesto, ícones (192/512/maskable), `display: standalone`, `start_url`/`scope`, service worker só de casca (sem cachear vídeo), mesmo padrão do Pulse/Cloud (lidos só para referência) | S3 |
| Q02 | 00:23 | O botão de voltar às vezes sai do app | No modo standalone, nenhum link interno abre fora do `scope` nem com `target=_blank`; links externos saem explicitamente; teste de que todo `href` interno está dentro do `scope` | S3 |
| Q03 | 00:37 | Ao abrir o app, o fundo aparece branco | `background_color`/`theme_color` do manifesto = fundo escuro do tema; `<meta name="theme-color">` nos 2 temas; `color-scheme` no `<html>` | S3 |
| Q04 | 00:44 | Ícone antes de "Pedro Fernandes" no cabeçalho | Monograma próprio "PF" (SVG, traço do sistema de ícones do apex), o mesmo do ícone do PWA | S3 |
| Q05 | 01:07 | Bandeira dentro de um quadrado como o botão de tema | Seletor de idioma no mesmo botão quadrado (mesma caixa, borda e foco) do botão de tema | S3 |
| Q06 | 01:15 | Apresentação em vídeo pronta: vídeo principal do site | A03 v5 (8 min 27 s) no quadro 16:9 da home, PT e EN, com as legendas `.pt.vtt`/`.en.vtt` (padrão pelo idioma da página); encerra a exceção D-R04 | S1 (mídia) + S3 (player) |
| Q07 | 01:47 | "Da ideia à produção na indústria e no comércio", não "varejo" | Texto da home (PT/EN) e onde mais a frase aparecer | S3 |
| Q08 | 01:59 | Abaixo de "Fundador da Ailow", a formação: administrador, MBA "e o caramba a quatro" | Linha de formação na home com os fatos já publicados no CV/LinkedIn (`fontes-linkedin.md`); nada inventado | S3 |
| Q09 | 02:09 | O CV em PDF não está legal: reestruturar todo | PDF novo (PT/EN e variantes) gerado do conteúdo novo do CV, ≤ 2 páginas nas variantes | S2a |
| Q10 | 02:35 | CV online atualizado com tudo o que foi dito hoje, "o máximo do máximo" | Página `/cv` reescrita a partir dos cases narrativos (gestão, n8n) e do contexto de 10/12 | S2a |
| Q11 | 03:00 | "Fundador da Ailow, problema tirado do papel, um SaaS" está largado; a Ailow nasceu de uma necessidade da Copel; analisar a fundo tudo o que foi feito (n8n, gestão, software) | Experiências reescritas em problema → o que fiz → resultado, a partir das fontes do repositório e dos repositórios dos produtos (só leitura); a Ailow contada como nascida da necessidade da Copel | S2a |
| Q12 | 03:51 | Trocar a foto do CV por uma melhor do acervo de `D:/videos` | Quadro escolhido no acervo da marca-pedro, revisado (ADR 008, revisão V13), WebP ≤ 80 KB; também na home se for melhor | S2a |
| Q13 | 04:17 | Botões de LinkedIn e e-mail estão certos | Nada a mudar | — |
| Q14 | 04:22 | Revisar o site inteiro com todas as informações de hoje | Cada sessão revisa o texto da sua área contra os cases de 10/12; a S9 faz a varredura final | todas + S9 |
| Q15 | 04:57 | Case do n8n: os fluxos têm de abrir ajustados à tela (sobretudo os grandes) | "Ajustar à tela" automático ao carregar e ao trocar de fluxo, medido por E2E (o fluxo inteiro cabe na área visível) | S4 |
| Q16 | 05:14 | O seletor dos fluxos está longe do quadro | Seletor colado ao quadro (logo acima, na mesma moldura), nos 2 tamanhos | S4 |
| Q17 | 05:52 | Tudo o que é novo no pedro.ailow vai para o diário | Entradas novas no feed para cada novidade da rodada (e as dos cases de 10/12), com prova | S5 |
| Q18 | 05:52 | Pensar numa subseção para reorganizar todo o diário | Sessão própria (S5) | S5 |
| Q19 | 06:10 | Cases técnicos (SGI Financeiro, Ailow Cloud, Pulse) estão de acordo, mas atualizar para 10/12 e modernizar | Revisão dos 3 cases com o estado de 10/12 (implantação do Cloud em 09/12, Pulse com UI pública, SGI) | S2b |
| Q20 | 07:00 | Mostrar cursos e capacitações; problemas que chamem atenção (os atuais são genéricos) | Seção de formação e capacitações completa no CV; problemas concretos (com número e prova) | S2a |
| Q21 | 07:17 | Stack: front-end só tem 1 item; inflar analisando os produtos a fundo | Stack refeita a partir dos `package.json`/código dos produtos (index, cloud, pulse, SGI, bancada de vídeo, harness), cada item com "como uso" e prova | S2b |
| Q22 | 08:13 | Outros sites: Outline, JAC Plano de Saúde (Tiozão do Thai ainda não) | Entram na stack/trajetória como sites entregues (nome autorizado pelo Pedro nesta fala); Tiozão fica fora | S2b |
| Q23 | 08:13 | O que entrar de novo na stack vai para o diário | Entradas no feed (S5) | S5 |
| Q24 | 08:40 | Diário: filtro, resumo executivo e sumário (por data ou tema) antes das provas | Topo do diário com resumo executivo + sumário por tema; filtros por tema/produto sem quebrar a leitura sem JS | S5 |
| Q25 | 09:03 | Tudo o que for novo em cases, CV e stack consta no diário | Igual a Q17; a S9 confere a cobertura | S5 + S9 |
| Q26 | 09:54 | Trajetória: UI excelente, faltam animações; subseção só para isso | Sessão própria (S6): animações de entrada por marco, linha que se desenha, `prefers-reduced-motion` respeitado | S6 |
| Q27 | 10:13 | Marco de 09/12: implantação definitiva do Ailow Cloud na loja, no celular do dono e do operador | Marco novo na trajetória e entrada no feed; sem nome de pessoa (só "loja piloto"/Marcant, nome já público) | S2b + S5 |
| Q28 | 10:13 | O que for novo na trajetória também vai para o diário | Igual a Q17 | S5 |
| Q29 | 10:46 | Liberdade para renumerar o diário para ficar coerente | Ver D-R3-04 | S5 |
| Q30 | 10:56 | Mídia foi a maior decepção: tudo o que foi produzido na bancada tem de estar lá ("Experiências Inspiradoras", 3 vídeos) | Todas as peças prontas da bancada (lista C02), exceto FDS Ubajara e Tiozão; vídeos longos hospedados no próprio site (D-R3-01) | S1 + S7 |
| Q31 | 11:18 | Entrevistas da Record e da Globo assistíveis | Entrevistas completas (Record 2 min 45 s, Globo 3 min 18 s, e UFC 32 min) com legenda | S1 + S7 |
| Q32 | 11:35 | Palestra no Sindigráfica ilustrada com imagens/vídeos do acervo | Fotos do acervo (procedimento V13) no registro da palestra | S7 |
| Q33 | 12:02 | Mídia precisa de sumário que direcione quem assiste | Sumário no topo com âncoras por categoria (Apresentação, Na TV, Série Entrevistas, Ailow Cloud, O que eu faço, Chão de fábrica, Palestra) | S7 |
| Q34 | 12:46 | Clicar em "Pedro Fernandes" volta para a home | Marca do cabeçalho vira link para a home do idioma | S3 |
| Q35 | 13:08 | Aprimorar a home com todos os relatos recentes; "Por onde começar" fica | Home revisada (vídeo, frase, formação, provas atualizadas); "Por onde começar" intocado | S3 |
| Q36 | 13:33 | Minucioso, granular; PRs e merges liberados; deploy pronto de manhã | Este backlog; fechamento até o job `implantar em producao` em `waiting` | orquestrador |
| Q37 | 14:10 | Subagentes Sonnet ou Opus, orquestrador Opus | Opus nas sessões de UI, Sonnet nas demais | orquestrador |
| Q38 | 14:22 | ~15 vídeos prontos; fora FDS Ubajara e Tiozão do Thai | Ver C02 | S1 + S7 |
| Q39 | 15:10 | "Isso vai me vender": primeiro posicionamento de mercado, caprichar | Revisão com olhar de contratante na S9 | S9 |
| C01 | — | A03 v5 (8:27) + `_v5.pt.vtt`/`_v5.en.vtt` | Igual a Q06 | S1 + S3 |
| C02 | — | Lista das peças aprovadas (1 a 14) | Ver tabela "Vídeos" abaixo | S1 + S7 |
| C03 | — | "Veja se falta algo de mim" | Relatório final lista o que só o Pedro pode fazer | orquestrador |

Contagem: 39 (Q) + 3 (C) = **42 itens**, todos com sessão ou justificativa.

## Vídeos (C02 + Q30/Q31/Q38)

| # da lista | Peça | Situação antes | Decisão |
|---|---|---|---|
| 1 | Fixado 00 · O que eu faço? | já no site | mantém |
| 2 | Ailow · master LinkedIn v4 (6:24) | fora (longo) | entra, hospedado no site |
| 3 | Ailow · master Moodle v1 (6:39) | fora | **não entra**: mesma peça do item 2 numa versão anterior (D-R3-05) |
| 4–6 | Entrevistas P1 (7:13), P2 (4:25), P3 (3:27), 9:16 | fora (longos) | entram, hospedados no site; P3 com D-R3-03 |
| 7 | Teasers P1–P3 | P1 e P2 no site; P3 retirado na V06 | P3 volta (D-R3-03) |
| 8 | Pitch (1:21) + 4 reels | reels no site; pitch fora (nome do cliente em fala) | pitch entra (D-R3-02) |
| 9–11 | Chão #1, Chão #2, E6 | no site | mantém |
| 12–13 | FDS Ubajara, Tiozão | fora | fora (pedido do Pedro) |
| 14 | A03 · Apresentação (8:27) | fora | vídeo principal da home e da mídia |
| extra | Entrevistas completas: UFC Experiências Inspiradoras (32:09), TV Cidade Record (2:45), TV Verdes Mares Globo (3:18) | fora | entram, hospedadas no site (Q31) |

## Decisões do orquestrador

- **D-R3-01 (Q30/Q31, mídia longa):** os vídeos longos (≈ 70 min) são hospedados no próprio site, não no YouTube: o Pedro está ausente para subir no YouTube e quer o site pronto de manhã. Os `.mp4` (720p H.264, `faststart`) **não entram no git** (repositório público; o GitHub recusa arquivo > 100 MB): ficam como anexos de uma release do GitHub do próprio repositório e entram na imagem por `ADD --checksum=sha256:…` no Dockerfile (camada própria, verificada pelo hash). Pôster e legendas entram no git. ADR 011 com as alternativas (YouTube com fachada, Git LFS, git puro, volume na VPS).
- **D-R3-02 (pitch):** o pitch cita em fala o nome do primeiro cliente; a Marcant já é nome público no `/cloud` e no feed, e o Pedro pediu "todos os outros vídeos". Entra.
- **D-R3-03 (P3):** na V06 o teaser P3 saiu por uma tela de ERP desfocada (t ≈ 27–36 s, colunas "R$" ilegíveis). A peça foi ao ar na TV Verdes Mares; o Pedro pediu explicitamente a entrevista da Globo e "todos os vídeos". Entra, com a ressalva registrada no PR para o Pedro rever.
- **D-R3-04 (Q29, renumerar):** a decidir na S5 depois de medir a incoerência real; o número publicado é a URL permanente do apex (ADR 002). Se renumerar, exige revisão do ADR 002 e redirecionamento das URLs antigas.
- **D-R3-05 (master Moodle):** é a mesma peça do master v4 numa versão anterior; publicar as duas confunde quem assiste.
- **D-R3-06 (nomes):** Outline e JAC Plano de Saúde entram porque o Pedro os citou para o site nesta fala; nome de pessoa (dono da loja, operador) não entra.

## Sessões

| Sessão | Escopo | Modelo | Depende de |
|---|---|---|---|
| S1 · Mídia longa | transcodificação, pôsteres, legendas, contrato de pacote longo, ADR 011, Dockerfile, importação dos curtos que faltam (pitch, teaser P3) | Sonnet | — |
| S3 · Casca, PWA e home | PWA, cabeçalho (monograma, botões, link da marca), home (vídeo A03, frase, formação) | Opus | contrato de caminho da S1 (definido no prompt) |
| S2a · CV | conteúdo, página e PDF do CV (PT/EN, variantes), foto nova | Opus | S3 integrada |
| S2b · Conteúdo técnico | stack, cases técnicos, marco de 09/12 na trajetória | Sonnet | S3 integrada |
| S4 · Fluxos do n8n | ajuste à tela e seletor colado ao quadro | Opus | S2 integradas |
| S7 · Mídia | página `/midia` com sumário e todas as peças; palestra com fotos | Opus | S1 integrada |
| S5 · Diário | entradas novas de toda a rodada + resumo executivo, sumário, filtros | Opus | S2a, S2b, S4, S7 |
| S6 · Trajetória | animações | Opus | S2b |
| S9 · QA e olhar de contratante | varredura final, E2E, Lighthouse, peso, paridade EN | Sonnet | todas |
| Fechamento | CHANGELOG/versão 1.22.0, PR, CI, merge, release da mídia, Deploy até o Approve | Opus (orquestrador) | S9 |

## Status final do backlog (S9, 2026-12-10)

Legenda: **feito** = no código desta branch, com o commit; **decisão** = atendido por uma decisão registrada (nada a construir); **pendência do Pedro** = só ele pode fazer ou confirmar. Um item feito pode ter uma ressalva do Pedro (coluna própria). Todo o site só vai ao ar com o Approve do deploy (Q36).

| ID | Status | Onde (commit · arquivo · decisão) | Ressalva / pendência do Pedro |
|---|---|---|---|
| Q01 | feito | `46f6e4f` · `public-pedro/manifest.webmanifest`, `sw.js` · D-R3-S3 | — |
| Q02 | feito | `46f6e4f` · `Base.astro` (Voltar no standalone) · D-R3-S3-03 | — |
| Q03 | feito | `46f6e4f` · fundo inline e `theme-color` | — |
| Q04 | feito | `46f6e4f` · `Monograma.astro`, `scripts/icones-pedro.mjs` | — |
| Q05 | feito | `46f6e4f` · `.idioma` e `.botao-tema` na mesma regra | — |
| Q06 | feito | `44175ed` (mídia longa, ADR 011) + `46f6e4f` (player) · `QuadroVideo.astro` | — |
| Q07 | feito | `46f6e4f` (home e CV) + `b6585c9` (case do Cloud sem "varejo") · D-R3-S9-05 | — |
| Q08 | feito | `46f6e4f` · `home.*.md` `formacao` | — |
| Q09 | feito | `58405d2` + PDFs regerados em `abdecc9` e `b6585c9` · `public-pedro/cv/` | — |
| Q10 | feito | `58405d2` · `content/pedro/cv.*.md`, `Cv.astro` | — |
| Q11 | feito | `58405d2` · contexto do cargo de Fundador | — |
| Q12 | feito | `58405d2` · `public-pedro/pedro-foto/pedro-cv-480.webp`; home sem troca (D-R3-S9-03) | autorizar o uso da imagem da UFC (a foto é um quadro do programa) |
| Q13 | decisão | nada a mudar (LinkedIn e e-mail) | — |
| Q14 | feito | todas as sessões + varredura da S9 (`b6585c9`, `dafbfda`) · D-R3-S9-05 | — |
| Q15 | feito | `ca36abd` (ajuste à tela) + `52953bb` (teto 1:1) · D-R3-S4-01, D-R3-S9-06 | — |
| Q16 | feito | `ca36abd` · `CaseFluxo.astro`, `case-fluxo.css` · D-R3-S4-02 | — |
| Q17 | feito | `613e016`, `78af2ea`, `62ad037`, `195b447` · #108 a #128 | — |
| Q18 | feito | `62ad037` · `src-pedro/lib/diario.ts`, `Diario.astro` | — |
| Q19 | feito | `613e016` (cases de 10/12) + `b6585c9` (problema do Cloud) | — |
| Q20 | feito | `58405d2` · `content/pedro/cv/capacitacoes.json` | — |
| Q21 | feito | `613e016` + `78af2ea` · `stack.*.json` (38 itens) · D-R3-S8-01 | — |
| Q22 | feito | `613e016` + `78af2ea` · Outline (#24), JAC (#111, #116); Tiozão fora (D-R3-S8-04) | endereço publicado do Outline; confirmar se a produção da JAC é a 0.37.1 |
| Q23 | feito | `78af2ea` + `62ad037` · #116 a #118, #125 | — |
| Q24 | feito | `62ad037` · D-R3-S5-02, D-R3-S5-06 | — |
| Q25 | feito | `62ad037` + `195b447` · cobertura conferida na S9 (D-R3-S9-08) | — |
| Q26 | feito | `ce7f50e` + `21fcafb` · `trajetoria.css` · D-R3-S6 | — |
| Q27 | feito | `613e016` (marco de 09/12 e #108) | — |
| Q28 | feito | `62ad037` + `195b447` (#128) | — |
| Q29 | decisão | não renumerar · D-R3-S5-01 | — |
| Q30 | feito | `44175ed` + `008a751` · 20 vídeos; FDS Ubajara e Tiozão fora | — |
| Q31 | feito | `44175ed` + `008a751` · entrevistas completas com legenda | autorizar a imagem da UFC; a entrevista da UFC cita em fala endereço comercial e a internação do pai (público na origem): confirmar que pode ficar |
| Q32 | feito | `008a751` · `public-pedro/fotos/sindigrafica/` | — |
| Q33 | feito | `008a751` · sumário de 7 categorias | — |
| Q34 | feito | `46f6e4f` · marca do cabeçalho leva à home (E2E) | — |
| Q35 | feito | `46f6e4f` · home revisada; "Por onde começar" intocado (conferido na S9) | — |
| Q36 | pendência do Pedro | fechamento do orquestrador até o job `implantar em producao` em `waiting` | **Approve do deploy** |
| Q37 | decisão | modelos por sessão (Opus na UI, Sonnet no resto) | — |
| Q38 | feito | `008a751` · D-R3-05 (master Moodle fora) | — |
| Q39 | feito | S9 (`dafbfda`, `52953bb`, `44fc14a`, `b6585c9`) · `sessoes/S9.md` | — |
| C01 | feito | `44175ed` + `46f6e4f` | — |
| C02 | feito | `44175ed` + `008a751` · pitch (D-R3-02) e teaser P3 (D-R3-03) | primeiro nome do dono da loja nas legendas do pitch e do master; quadro do ERP desfocado no P3 (t ≈ 27–36 s) |
| C03 | feito | lista do que só o Pedro faz: `sessoes/S9.md` | — |

**Resumo:** 42 itens = **38 feitos** (4 com ressalva do Pedro: Q12, Q22, Q31, C02) + **3 decisões** (Q13, Q29, Q37) + **1 pendência do Pedro** (Q36, o Approve). Nenhum item sem status.
