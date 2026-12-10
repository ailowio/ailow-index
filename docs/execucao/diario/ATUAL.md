# Diário — ailow-index (3 últimas entradas)

Entradas antigas: `diario/ARQUIVO-*.md` (ler só sob demanda).

<!-- Formato:
### SNN — <título> — <AAAA-MM-DD> — <LLM>
Feito: · Números (antes -> depois): · Decisões: · Pendências para a próxima: · Verificação:
-->

### PEDRO — pedro.ailow.com.br + Fase 0 do index — 2026-12-07/08 — Claude Opus 5.5 (executora) + subagentes Sonnet
Leu: SPEC `docs/pedro/SPEC.md` (local), plano e recon da sessão planejadora (`docs/pedro/PLANO.md`, `00-recon.md`), 20 vídeos de carreira pela bancada (`docs/pedro/fontes/`), digests mascarados das sessões desde o deploy de 24/11 (só em `.private/`).
Feito: subdomínio `pedro.ailow.com.br` como 2º build Astro na mesma imagem (ADR 010; nginx por Host, router Traefik só por acréscimo), não indexável (meta, `X-Robots-Tag`, robots, flag `PEDRO_PUBLIC_LAUNCH=false`); home, 5 cases, 4 páginas por família de vaga, stack, CV (HTML + PDF PT/EN e por família), trajetória, mídia, diário (visão pedro), EN com selo de revisão; `visibilidade`/`canonical` no feed; 21 entradas novas (085–106, 18 confirmadas). Versão 1.18.0.
Decisões: `docs/pedro/DECISOES.md` (D-P01..13 da planejadora; D-E01..07 da executora); perguntas e pendências em `docs/pedro/PERGUNTAS.md` e `PENDENCIAS.md`.
Testes antigos alterados (registro D-E02/D-E06): fixture V09 + totais (`v09-diario.test.ts`, `v11-correcoes-feed.test.ts`), E2E do feed do apex com a regra de visibilidade (`pedro-feed.e2e.ts`, `v09-diario.e2e.ts`).
Números: Vitest 805 → 1016; E2E da suíte completa 1512 passed (antes das páginas finais) e projetos pedro 408 passed no fim; Lighthouse pedro 1/1/1 (desempenho, acessibilidade, boas práticas) nas 4 rotas.
Pendências: Approve do deploy (Pedro), PR `feat/ailow-separacao` sem merge, PD01–PD03.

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
