# Diário — ailow-index (3 últimas entradas)

Entradas antigas: `diario/ARQUIVO-*.md` (ler só sob demanda).

<!-- Formato:
### SNN — <título> — <AAAA-MM-DD> — <LLM>
Feito: · Números (antes -> depois): · Decisões: · Pendências para a próxima: · Verificação:
-->

### COLHEITA — 1ª rodada da skill atualizar-portfolio + PDFs do CV — 2026-12-11 — Claude Opus 5.5
Leu: CLAUDE.md, PROTOCOLO, ADR 002/008/011, contrato bancada-site, HANDOFF/README/RETRO do Sebrae Comunica na bancada; digest mascarado da colheita (`.private/colheita/2026-12-11-18-29/`).
Feito: `scripts/colheita.mjs` + `colheita-lib.mjs` (23 testes; canário: máscara desligada → 13 vermelhos); skill `atualizar-portfolio` em `~/.claude/skills` e `~/.cursor/skills`; `docs/pedro/colheita/` (estado + REGISTRO). Itens 1–5 autorizados: feed #129, evidência, trajetória, CV (PT/EN), /midia com a categoria "reconhecimentos" e a peça longa `sebrae-comunica-2026` (pacote gerado do master v6 aprovado: 720p 1,23 Mbps, pôster foto 04 a 20 KB, legenda PT do cut.json e EN traduzida; anexo da release `midia-longa-2026-12-10`, hash conferido no download). PDFs do CV: 5 de 6 com linhas sobrepostas na p2 (também na `main`); print sem grid nos contêineres → 0 sobreposições (PyMuPDF), mesmas páginas; guarda `cv-impressao-sem-grid.test.ts` (canário: cargo de volta a grid → vermelho). Versão 1.23.0.
Testes antigos alterados (spec nova, autorizada): `midia-longa.test.ts` (9 peças), `r3-midia.test.ts` (21 vídeos, 8 categorias), `r3-midia.e2e.ts` (21 peças, 8 âncoras), `v09-diario.test.ts` + fixture (121 publicadas), `r3-diario.test.ts` (#129 depois da #128).
Números: Vitest 1345 → 1385 (+23 colheita, +11 conteúdo da rodada, +6 guarda do print); peso /midia 441 de 450 KiB (o pôster a 30 KB estourava: 450,7).
Pendências: adiados na colheita (Pulse, SGI, vídeo de lançamento: o Pedro roda a skill de novo quando ficar pronto).

### Case de gestão narrativo + linha do tempo — 2026-12-09 — Claude Sonnet 5.5
Leu: CLAUDE.md, PROTOCOLO, `.private/cases/gestao-aquisicao-relayout/` (prompt, inventário, transcrição), esquemas, testes de conteúdo, paridade e build do pedro.
Feito (branch `docs/case-gestao-narrativo`, worktree `D:/apps/_wt-case-gestao`, sem commit): case de gestão em `formato: narrativo` (9 capítulos PT/EN) com linha do tempo de 10 marcos, ícones SVG de traço e animação CSS por rolagem (sem JS); feed #107 (só pedro, prova privada); 3 evidências novas e 2 reforçadas; marco da trajetória com a prova nova; PDFs do CV regenerados.
Bug pré-existente corrigido: o minificador punha `view()` dentro do atalho `animation`, e a animação da /trajetoria nunca rodou; teste no build com canário (L-0061).
Testes antigos alterados: `conteudo.test.ts` (ordem fixa vale sem `formato`; narrativo com 5–10 capítulos), `v09-diario.test.ts` + fixture (99 → 100, #107), conforme o procedimento da fixture.
Canários (L-0006): âncora quebrada reprova o build; narrativo curto/repetido, marco em capítulo inexistente e ícone desconhecido reprovam; atalho com timeline reprovou a /trajetoria antes da correção.
Números: Vitest 1152 passed; `npm run verify` exit 0.
Pendências do Pedro: confirmar o #107 (`verificacao: confirmado`), nome da adquirida (variante B no INVENTARIO privado), "galpões trocam de função" × "galpão vizinho", lista local `conteudo-bloqueado.local.txt` ausente.

### Case 02 em formato fluxo + cases em ordem cronológica + v1.21.0 — 2026-12-09 — Claude Opus 5.5
Leu: áudio "Relato Case 02 n8n" (transcrito; cópia e print em `.private/cases/agentes-ia-operacao/`), entrada anterior, esquemas, `Fluxo.astro`, `src/data/fluxos/`, feed #1, #3, #11, #13, #18, #19, #28, #29, #33, #54.
Feito (continua a sessão de gestão, mesma worktree): `formato: fluxo` (etapas → capítulos, `fluxos` de `src/data/fluxos`, `documento` em `public-pedro/documentos`); case 02 reescrito ("n8n: do primeiro servidor ao primeiro PCP e aos agentes de IA", 9 capítulos PT/EN, 11 nós); print da VPS em webp (13 KB); laboratório com os 5 fluxos do apex, um por aba; `Fluxo.astro` com vários na página e controles em EN; `SLUGS_CASES` cronológico; 4 evidências novas, LINA descontinuada; PDFs do CV; versão 1.21.0.
Testes antigos alterados (decisão do Pedro, áudio de 09/12): `conteudo.test.ts` (outros 4 → outros 3 no template fixo); `pedro.e2e.ts` (8 seções só sem `formato`, lido do disco; já reprovava o narrativo, L-0062).
Canários (L-0006): seletor `.lab-painel` sem escopo (perdia para `.conteudo section`) deixou as 5 abas abertas e o E2E do laboratório reprovou; poucas etapas, capítulo/fluxo inexistente, fluxo repetido, documento ausente, categoria desconhecida e período sem início reprovam.
Números: Vitest 1152 → 1157; `npm run verify` exit 0; peso `/cases/agentes-ia-operacao` JS 1,60/2 KiB, total 45,9/60 KiB. E2E: projetos pedro 570 + 6 passed depois das correções; suíte completa morta pelo sistema por falta de memória com 951 passed e 0 falhas (o CI roda a completa).
Pendências do Pedro: data do PCP no Asana (relato 2025 × fluxos de 08/01/2026), aviso de Pix sem data/entrada no feed, caminhos da seção "próximos aprimoramentos" (não vieram).

### PEDRO R3 — rodada 3 do pedro.ailow.com.br + v1.22.0 — 2026-12-10 — Claude Opus 5.5 (orquestrador) + subagentes Opus/Sonnet
Leu: áudio "Aprimoramentos Pedro ailow" (transcrito, 42 itens em `docs/pedro/rodada-3/PLANO.md`), vídeo A03 v5 e legendas, lista de 14 peças da bancada, relatos das sessões.
Feito (branch `feat/pedro-rodada-3`, PR #58; 9 sessões em worktrees próprias, integradas por merge local): S1 mídia longa no próprio site (ADR 011: release `midia-longa-2026-12-10` + `ADD --checksum`, Range 206 no smoke); S3 PWA, monograma PF, idioma junto do tema, A03 na home; S2a CV (3 cargos, 6 números com prova, capacitações, foto nova, PDFs); S2b casos técnicos até 10/12; S8 stack 20 → 38 itens e feed #116–#118 (#110 fundido no #24); S7 mídia com 20 vídeos e fotos do Sindigráfica; S4 fluxos do n8n ajustados à tela e seletor colado; S6 trajetória animada; S5 diário com resumo, sumário por tema/mês e filtros (#119–#127, sem renumerar, ADR 002 revisto); S9 QA, #128, menu 360 px, selo de IA P1–P3, consistência, Lighthouse CI com 6 rotas. Versão 1.22.0.
Decisões: `docs/pedro/DECISOES.md` (D-R3-01..08 e D-R3-S1..S9).
Números: Vitest 1211 → 1344; E2E completo 2039 passed, 0 falha; Lighthouse celular 1/1/1 em 6 rotas; feed publicado no pedro 108 → 120.
Lições: L-0063 (ADD --chmod sem bit x → 403), L-0064 (contagens mudadas sem E2E), L-0002 recorrência 10.
Pendências do Pedro: Approve do deploy; autorização da imagem da UFC; nome do dono da loja nas legendas; endereço comercial e internação do pai na legenda da UFC; quadro do ERP no P3; JAC 0.37.1 em produção; endereço do Outline; `selo_ia` nos `site.json` P1–P3 da bancada; "MBA 2023" na trajetória do apex; trechos ambíguos de legenda.
