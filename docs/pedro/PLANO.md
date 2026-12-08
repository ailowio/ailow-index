# PLANO — pedro.ailow.com.br + separação Ailow/Pedro + atualização do ailow index

> Sessão PLANEJADORA · 2026-12-07. Fonte de verdade: `SPEC.md` (o ADENDO de 2026-12-07 prevalece). Recon: `00-recon.md`. Decisões de arquitetura: `DECISOES.md` (D-P01…D-P13).
> Gate de leitura (harness §1): **tipo** = nova feature de UI + conteúdo do feed (ADR 002) + mudança de deploy via labels no pipeline existente; **tier A**; **regras** TEST-01..08, CODE-*, GIT-*, CI-01/09, SEC-01/05/12, OPS-04/05, AUD-24/27/90/96, ARQ/DOC (ADR 010), IA-*, MC-*, UXM-*; **lições** L-0002, L-0006, L-0012, L-0015, L-0017, L-0022, L-0024/0031, L-0025, L-0026, L-0027/0036, L-0033, L-0048, L-0051. Critérios de aceite mensuráveis: §5 (gates) e SPEC §6.

## 0. Princípios dos vídeos
`fontes.status` = `EM_ANDAMENTO` quando este plano foi fechado. Por isso existe a tarefa **WF2 — aplicar princípios** (abaixo): quando `01-principios-fontes.md` estiver pronto, ele vira **entrada obrigatória** de W3 (matriz), W4 (conteúdo PT), W6 (design/estrutura das páginas) e W8 (CV), e cada decisão de conteúdo/design em `DECISOES.md [EXEC]` cita `[Pnn · videoId@mm:ss]`. Se W4 começar antes do `PRONTO`, ela roda e a WF2 faz uma passada de revisão depois (timebox 30 min).

## 1. Workstreams e DAG

```
WF fontes (EXEC, já em curso) ──► WF2 aplicar princípios ─┐
W0 ingestão do index (Fase 0) ────────────┐               │
W1 scaffold do subdomínio (builder) ──┐   │               │
                                      │   ▼               ▼
                                      │  W2/W3 evidências+matriz ──► W4 conteúdo PT ──► W5 tradução EN
                                      │        │                         │                 │
                                      │        └──► W10 lacunas (Opus)   ▼                 ▼
                                      ├──────────────────────────────► W6 integração (builder) ◄─┘
                                      │                                  │  + W8 CV PDF
                                      └──► W7 separação Ailow (wip) ─────┤
                                                                         ▼
                                                               W9 QA ──► W11 Fase 9 (EXEC)
```
**Paralelo agora:** WF ∥ W0 ∥ W1. **Depois:** W2/W3 (precisa W0 pronto, para incluir as entradas novas) → W4 → W5 ∥ W6 (W6 começa com o PT e encaixa o EN quando chegar) ∥ W7 (precisa só do commit de W1 com o filtro de `visibilidade`). **Por fim:** W9 → W11.
Commits: a EXECUTORA revisa cada entrega (regras 4, 5, 8, 9 + diff) e commita `pedro(<workstream>): …` na `feat/pedro-subdomain` (a W7 fica na worktree `wip/ailow-separacao`).

## 2. Tarefas

### WF — fontes (EXECUTORA + `pedro-fontes`) — em curso
- **Possui:** `docs/pedro/fontes/`, `.private/fontes/`, `docs/pedro/01-principios-fontes.md` (consolidação é do Opus).
- **Aceite:** ≥ 15 de 20 vídeos com ficha (falhas registradas na ficha); `01-principios-fontes.md` com princípios deduplicados e ranqueados (Pnn), contradições com a escolha e o porquê, e checklist de conteúdo/design; `fontes.status = PRONTO`.

### WF2 — aplicar princípios (EXECUTORA, Opus)
- **Entradas:** `01-principios-fontes.md`, entregas de W3/W4/W6/W8. **Saídas:** seção "Checklist de princípios" em `03-posicionamento.md` (cada item: cumprido/onde, ou não aplicado/porquê) e citações `[Pnn · videoId@mm:ss]` nas decisões `[EXEC]`.
- **Aceite:** 100% dos itens do checklist do `01` marcados; nenhuma decisão de conteúdo/design sem citação.

### W0 — ingestão do index (Fase 0) (`pedro-ingestor`; a EXECUTORA já começou o extrator mascarado)
- **Possui:** `.private/ingestao/**`, `docs/pedro/00-ingestao-index.md`, arquivos **novos** `src/content/prs/0NN-*.md` (a partir de **#089**; 085–088 reservados às candidatas, D-P04), `src/data/ferramentas.json` e `soft-skills.json` **só para acrescentar** ids novos (EXECUTORA confere).
- **Entradas:** 219 `.jsonl` desde 2026-11-24T04:46Z; 3 `workspaceStorage` + `globalStorage` do Cursor (leitura ro/imutável, cópia filtrada, D-P05); `git log --all` de ailow-cloud (209), ailow-pulse (99), sgi-copel + worktrees do Cursor (33), `D:/apps` raiz (8); candidatas 085–088.
- **Regras:** as do agente (`.claude/agents/pedro-ingestor.md`): máscara antes de exibir; repositório público; `verificacao: confirmado` **só com prova vista no git** (commit/PR/tag/deploy); dúvida → `pendente` e listada. Candidatas: 085 e 086 podem virar `confirmado` se os commits do SGI de 26–27/11 sustentarem (sem número de versão do SGI como KPI); 087/088 **sanitizadas** (sem id de app, código de erro, id de canal, nome de inbox) ou ficam `pendente`/`fora`.
- **Campos novos:** `visibilidade` e `canonical` (D-P03) só entram no frontmatter **depois** que o commit W1-a (schema) estiver na branch; antes disso, ficam no relatório.
- **Aceite:** relatório com fontes (contagens), tabela de feitos (data · repo · stack · status · prova · decisão), propostas de atualização de entradas antigas (sem editá-las), contagem de máscaras por tipo; `npm run test` e `npm run build` verdes com as entradas novas; `rg -n "{{PREENCHER" src/content/prs` = 0; linter de conteúdo sem erro; 0 duplicata com 001–088 (revisão do Opus).

### W1 — scaffold do subdomínio (`pedro-builder`) — começa já
Em ordem, cada passo test-first e um commit da EXECUTORA:
- **W1-a schema/filtro:** `visibilidade` (default `["ailow","pedro"]`) e `canonical` em `src/changelog/esquemas.ts`/`tipos.ts`; função `visiveisEm(entradas, "ailow"|"pedro")` em `regras.ts`; o feed do ailow.com.br (`/pedro`, labels, stack, feed.json, trajetória) passa a filtrar por `ailow`. **Aceite:** teste novo + canário; `dist/` do ailow.com.br **byte a byte igual** ao da `main` (exceto o que depende de versão) — comparar com `diff -r` de dois builds.
- **W1-b segundo build:** `astro.pedro.config.mjs` (`srcDir: ./src-pedro`, `outDir: ./dist-pedro`, `publicDir: ./public-pedro`, `cacheDir: ./node_modules/.astro-pedro`, `site: https://pedro.ailow.com.br`, `output: static`, `build.format: directory`); scripts `build:pedro`, e `build` passa a rodar os dois (ou `verify` chama os dois — o `check` também roda no `src-pedro`); `peso` com orçamento das rotas pedro. **Aceite:** `npm run verify` verde; `dist/` inalterado.
- **W1-c indexação (D-P02):** `src-pedro/config/lancamento.ts` (`PEDRO_PUBLIC_LAUNCH = false`), layout com meta robots, `robots.txt` `Disallow: /`, sem sitemap, JSON-LD `Person` (só fatos da SPEC §1), OG tags (imagem OG própria gerada como as do site, `scripts/og.mjs`). **Aceite:** teste que varre `dist-pedro/**/*.html`: 100% com `noindex, nofollow`, 0 sitemap; canário com a flag `true` reprova o teste do noindex.
- **W1-d PREENCHER (D-P07):** `src-pedro/lib/preencher.ts` + plugin rehype local + componente do selo. **Aceite:** teste unitário + varredura de `dist-pedro` = 0 `{{PREENCHER` (canário).
- **W1-e nginx/Traefik/Docker:** 2º `server` (`server_name pedro.ailow.com.br`, root `/usr/share/nginx/pedro`, CSP por hash própria `csp-hashes-pedro.conf`, `X-Robots-Tag` em cada `location` via `ops/web/seguranca-pedro.conf`), `default_server` explícito no atual; Dockerfile copia/compila o pedro; `ops/stack/index.yaml` ganha **só** `ailow-index-pedro` (router) e `ailow-index-pedro-noindex` (middleware headers `customResponseHeaders.X-Robots-Tag`), router com `ailow-index-hsts` reutilizado e `service=ailow-index`; `scripts/smoke-imagem.mjs` testa também com `Host: pedro.ailow.com.br` (200, `X-Robots-Tag`, robots `Disallow`) e confirma que o host padrão segue igual. **Aceite:** `test/deploy-stack.test.ts`/`imagem-nginx.test.ts` **acrescidos** (nunca alterados) cobrem: routers antigos intactos (texto idêntico), router novo só com Host pedro; job `imagem` verde no CI; build local da imagem (`docker build`) + smoke se o Docker estiver disponível (senão, o CI decide e isso é registrado).
- **W1-f esqueleto das rotas** (placeholders com selo pendente): `/`, `/cases`, `/cases/[slug]`, `/para/[familia]`, `/cv`, `/stack`, `/trajetoria`, `/diario` (visibilidade `pedro`, só `confirmado`), `/midia`, `/en/…`. Identidade: tokens/Barlow do Pulso (`src/styles/tokens.css`), assinatura "Pedro Fernandes" em vez do logo Ailow, rodapé "fundador da Ailow → ailow.com.br" (link **de** pedro **para** ailow é permitido; o contrário não). Zero terceiros (ADR 005).
- **E2E pedro:** projeto Playwright próprio com `testMatch: "e2e/pedro/**"` e `webServer` servindo `dist-pedro` na porta **4330** (servidor estático sem dependência, `scripts/servir-estatico.mjs`, para não disputar o `astro preview` do site, L-0012); 390 px e 1440 px; axe 0 violações; 0 erro de console; contagem de requisições a terceiros = 0.
- **Possui:** `astro.pedro.config.mjs`, `src-pedro/**`, `public-pedro/**`, `e2e/pedro/**`, `test/pedro/**`, testes novos acrescentados, `ops/web/*`, `ops/stack/index.yaml` (só acréscimo), `Dockerfile`, `scripts/{csp,smoke-imagem,peso,servir-estatico,pedro-cv-pdf}.mjs`, `scripts/orcamentos-peso.json`, `package.json` (scripts), `playwright.config.ts`, `lighthouserc.pedro.cjs`, `src/changelog/*` (W1-a). **Não** possui conteúdo (`content/pedro/**`).

### W2/W3 — evidências e matriz (`pedro-evidencias`)
- **Entradas:** SPEC §1–3, feed `confirmado` (após W0), `00-ingestao-index.md`, `01-principios-fontes.md` (se pronto). **Saídas:** `content/pedro/evidence.json`, `docs/pedro/02-matriz-vagas.md`.
- **Requisitos das vagas:** a EXECUTORA busca as 11 descrições (web-fetch; Impulsamos sem link) e passa ao subagente um resumo de requisitos por vaga, salvo em `docs/pedro/vagas/<familia>-<empresa>.md` (só requisitos, sem copiar o anúncio inteiro). Vaga fora do ar → registrar e usar as demais da família.
- **Aceite:** JSON válido contra um schema Zod (teste em `test/pedro/evidence.test.ts`, escrito pelo builder: campos e enums da SPEC Fase 2, `prova` não vazia, `metrica` = texto da fonte ou PREENCHER, toda `prova` de rota do feed aponta para entrada `confirmado` existente); matriz cobre 100% das vagas, cada requisito com forte/parcial/lacuna + ids; lacunas consolidadas.

### W4 — conteúdo PT (`pedro-conteudo`)
- **Saídas (formato fechado):**
  - `content/pedro/home.pt.md` — frontmatter: `headline`, `subheadline`, `provas` (3 × {`titulo`, `evidencia`, `rota`}), `ctas` (cv, linkedin, email).
  - `content/pedro/cases/<slug>.pt.md` — slugs `sgi-financeiro-nfe-conciliacao`, `pulse-iot-industrial`, `ailow-cloud-saas`, `agentes-ia-operacao`, `gestao-aquisicao-relayout`; frontmatter `titulo`, `cliente` ("Copel (indústria gráfica e têxtil)" quando for o caso), `periodo`, `status`, `stack[]`, `evidencias[]` (ids), `familias[]`, `resumo` (≤ 220 caracteres); corpo com os H2 **nesta ordem**: Contexto, Problema, Restrições, Decisões e trade-offs, Arquitetura, O que quebrou e como corrigi, Resultado, Stack. O 5º é curto.
  - `content/pedro/para/{fde,iiot,produto,automacao}.pt.md` — `familia`, `titulo`, `por_que_eu` (3 bullets com evidência), `requisitos[]` ({`requisito`, `cobertura`, `evidencias[]`}, vindo da matriz), `cases[]` (ordem), corpo curto.
  - `content/pedro/stack.pt.json` — 10–15 núcleo {`nome`, `nivel`: producao|com-apoio|estudou, `evidencia`}; a lista completa vem de `src/data/ferramentas.json` na página secundária.
  - `content/pedro/cv.pt.md` (base: resumo, experiência — "Sócio-gestor, Copel, 2015–atual" e "Fundador, Ailow, out/2025–atual" —, projetos, formação, idiomas, stack) + `content/pedro/cv/variantes.json` (por família: ordem das seções, cases em destaque, resumo de 2 linhas; **mesmos fatos**).
  - `content/pedro/trajetoria.pt.md` e `content/pedro/midia.pt.md` — só introduções; os fatos vêm de `src/data/trajetoria.ts`, `na-tv.ts`, `educacao.ts`.
  - `docs/pedro/03-posicionamento.md` — 3 headlines + escolhida + justificativa citando princípios; mapa case → evidências.
- **Aceite:** teste (builder) valida o frontmatter de todos os arquivos; todo número do texto aparece em `evidence.json`/feed ou está em PREENCHER (varredura da W9); "autodidata" ≤ 1 (só trajetória); sem "visionário/apaixonado/autodidata" na headline; sem PSM; Copel como cliente nos cases e como sócio-gestor no CV.

### W5 — tradução EN (`pedro-traducao`)
- **Saídas:** `.en.` de home, cases, `para/fde`, `para/iiot`, cv (+ `variantes` reaproveitado), com `revisao_pedro: pendente`. **Aceite:** mesmas chaves/ids/números do PT (teste de paridade escrito pelo builder: mesmo conjunto de `evidencias`, mesmos números, mesma contagem de PREENCHER).

### W6 — integração (`pedro-builder`)
- Liga as rotas ao conteúdo (coleções do `src-pedro/content.config.ts`), `/en/…` com `hreflang`, selo EN, `/para/[familia]` gerada da matriz/conteúdo, `/stack` (núcleo + link para a lista completa), `/diario` (visão pedro), `/midia` (Na TV com a fachada do YouTube existente, ADR 005), `/trajetoria` (reaproveita a do site, sem duplicar fatos), JSON-LD `Person`.
- **W8 CV:** `/cv` e `/en/cv` com CSS de impressão; variantes `/cv/[familia]`; `scripts/pedro-cv-pdf.mjs` gera `public-pedro/cv/pedro-fernandes-cv-{pt,en}[-familia].pdf` + `cv.pdf.json` (hash da fonte) (D-P06). **Aceite:** PDFs PT e EN com ≤ 2 páginas; teste do hash; link de download na home e no `/cv`.
- **Aceite geral:** `npm run verify` verde; E2E pedro verde (390/1440, axe 0, console 0, terceiros 0); Lighthouse local (`lighthouserc.pedro.cjs`) na home ≥ 0,90 Performance e Acessibilidade.

### W7 — separação Ailow (`pedro-ailow-copy`, worktree `wip/ailow-separacao`, D-P12)
- **Entradas:** commit de W1-a (filtro) e W1-f (rotas pedro existentes para os links). **Saídas:** copies institucionais, bloco "Fundador" com link para o subdomínio, trajetória/Na TV/1ª pessoa fora da Ailow, redirects 301 **desligados** atrás de `PEDRO_PUBLIC_LAUNCH`, `docs/pedro/04-separacao-ailow.md` (antes → depois).
- **Testes antigos que travam texto:** o subagente PARA e lista; a EXECUTORA decide caso a caso (a SPEC pede a mudança de conteúdo; mudar a expectativa de um teste de **conteúdo** que trava o texto antigo é decisão registrada em `DECISOES.md [EXEC]`, nunca teste de segurança/indexação).
- **Aceite:** `npm run verify` verde na worktree; tabela antes→depois completa; redirects provadamente desligados; PR aberto **sem merge**.

### W10 — plano de lacunas (Fase 7, EXECUTORA Opus)
- **Saída:** `docs/pedro/05-plano-lacunas.md`: para cada lacuna da matriz (mínimo: cloud gerenciada, LangGraph/MCP, entrevista em inglês, título formal) uma ação 30/60/90 dias cuja saída é **evidência publicável no próprio site** (entrada do feed, case, página). **Aceite:** toda ação com entregável verificável e data.

### W9 — QA (`pedro-qa`)
- Itens 1–8 do agente. **Aceite:** relatório `docs/pedro/qa/relatorio-qa.md` com veredito por gate; screenshots 390/1440 de todas as rotas do subdomínio e das 5 principais do ailow.com.br (antes/depois). QA reprovado → volta para W6/W4 (máx. 2 ciclos), depois segue com o que tiver e registra.

### W11 — Fase 9 (EXECUTORA) — sequência exata
1. `docs/pedro/deploy/baseline.md`: status HTTP e TLS (emissor, validade) dos 12 hosts de `.private/recon/hosts.md` (versão versionada mascarada, D-P13). Só GET/HEAD; MQTT só `openssl s_client`.
2. Bump 1.18.0 + CHANGELOG + ADR 010 (D-P01) + diário `ATUAL.md` (sem as 2 entradas locais de 087/088, que ficam fora do commit) + Estado de retomada do `plano-v2.md`.
3. PR `feat/pedro-subdomain` com template (resumo, checklist de gates, rollback). Esperar os 6 checks obrigatórios verdes + `lighthouse`.
4. `.state/gate.request` (link do PR, resumo, onde estão QA/screenshots/baseline). Esperar `gate.response` (laço em segundo plano, adendo 7). APROVADO → seguir; REPROVADO → corrigir (máx. 2 ciclos); 45 min sem resposta → seguir só com todos os gates verdes e escrever "deploy sem revisão independente" no topo do relatório.
5. Tag de rollback `pre-pedro-deploy-AAAAMMDD-HHMM` no commit atual da `main` (push da tag) e registrar a imagem/versão em produção (`v1.17.0`, digest do run 45328567167).
6. Squash merge; tag `v1.18.0` no commit mergeado (push) → esperar `Publicar imagem` verde (digest).
7. `gh workflow run deploy.yml -f tag=v1.18.0` → esperar `implantar em producao` ficar **waiting** → link do run no **topo** do `RELATORIO-NOITE.md` → **parar** (não aprovar: L-0027/L-0036).
8. `feat/ailow-separacao` a partir da nova `main` + diff da wip → PR **sem merge**.
9. `docs/pedro/deploy/RELATORIO-DEPLOY.md` (o que subiu, horários, gates, rollback em 1 comando: `gh workflow run deploy.yml -f tag=v1.17.0` + Approve) e roteiro pós-Approve para o Pedro: `curl -sI https://pedro.ailow.com.br/` (200, `x-robots-tag: noindex, nofollow`, HSTS), `curl -s https://pedro.ailow.com.br/robots.txt`, emissor do certificado (`openssl s_client … -servername pedro.ailow.com.br`), cada rota 200, download dos PDFs, e o baseline repetido host a host (qualquer regressão → rollback). Se o certificado não vier: L-0033 (`docker service update --force ailow-index_site`, mudança manual registrada — **só o Pedro**).
10. `RELATORIO-NOITE.md` (topo: link do run waiting + resumo do deploy; feito, decisões, pendências, 10 perguntas, roteiro de 20 min, trecho do `log.md`). Servidores parados e portas conferidas (L-0012). Lições da noite (`licoes.mjs nova`) e `check-harness.mjs` se mexer no harness.

## 3. Mapa de posse de arquivos (ninguém edita arquivo do outro)
| Dono | Arquivos |
|---|---|
| PLANEJADORA | `docs/pedro/00-recon.md`, `PLANO.md`, `DECISOES.md` (seções `[PLAN]`), `.claude/agents/`, `docs/pedro/review/`, `.state/{plano.status,gate.response}`, `.private/recon/` |
| EXECUTORA (Opus) | `01-principios-fontes.md`, `05-plano-lacunas.md`, `PERGUNTAS.md`, `PENDENCIAS.md`, `EXECUCAO.md`, `DECISOES.md [EXEC]`, `vagas/`, `deploy/`, `RELATORIO-NOITE.md`, ADR 010, CHANGELOG, `package.json` version, diário e plano-v2, todos os commits |
| pedro-fontes | `docs/pedro/fontes/`, `.private/fontes/` |
| pedro-ingestor | `.private/ingestao/`, `00-ingestao-index.md`, `src/content/prs/0NN-*.md` novos (≥ 089 e candidatas 085–088), acréscimos em `src/data/ferramentas.json`/`soft-skills.json` |
| pedro-evidencias | `content/pedro/evidence.json`, `02-matriz-vagas.md` |
| pedro-conteudo | `content/pedro/**/*.pt.*`, `content/pedro/cv/variantes.json`, `03-posicionamento.md` |
| pedro-traducao | `content/pedro/**/*.en.*` |
| pedro-builder | código do subdomínio e infra (lista em W1) |
| pedro-ailow-copy | worktree `wip/ailow-separacao` (copies da Ailow, redirects desligados, `04-separacao-ailow.md`) |
| pedro-qa | `docs/pedro/qa/`, `docs/pedro/screenshots/` |
Conflitos previsíveis: `src/data/ferramentas.json` (W0 acrescenta) × nada mais; `package.json` (builder: scripts; EXECUTORA: version) — serializar pelos commits.

## 4. Riscos
| # | Risco | Prob. | Impacto | Mitigação |
|---|---|---|---|---|
| R1 | Deploy para no Approve: o subdomínio **não** estará no ar quando o Pedro acordar | certa | médio | Adendo 3; relatório com link do run no topo e roteiro pós-Approve pronto |
| R2 | Mudança no nginx quebra o ailow.com.br | média | alto | `default_server` explícito; smoke dos 2 hosts no job `imagem`; reversão automática do `deploy.sh`; gate de diff do `dist/` |
| R3 | Certificado ACME do host pedro não sai | baixa | médio | DNS já resolve para o host (404 do Traefik hoje); se falhar: L-0033 no relatório (ação do Pedro) |
| R4 | Vazamento de dado sensível das transcrições para o repo público | média | **alto** | máscara antes de exibir; bruto só em `.private/`; linter em todas as entradas; gitleaks; revisão Opus + revisão independente |
| R5 | Invenção de número/fato no conteúdo | média | alto | evidence.json como única fonte; varredura de números sem fonte (W9); PREENCHER |
| R6 | Testes antigos de conteúdo travam a separação (W7) | alta | baixo | parar e decidir caso a caso; só testes de conteúdo; registro em DECISOES |
| R7 | `require_extra_approval_for_unattributed_changes` / checks `strict` bloqueiam o merge | média | médio | manter a branch atualizada com a `main` (merge, não rebase); se o ruleset exigir aprovação humana, registrar bloqueio e deixar PR aberto (não contornar) |
| R8 | Disco (C: ~20 GB, D: ~25 GB) | média | médio | nada de cópia integral do `.vscdb` de 14 GB; áudios/transcrições no D:; limpar só o que a própria noite criou em `.private/` se apertar |
| R9 | Dois builds Astro colidem no cache/data store | média | baixo | `cacheDir` próprio no build pedro; build em série |
| R10 | Lighthouse < 90 no runner/local | baixa | médio | mesmo orçamento do site (fontes locais, JS mínimo); medir local antes do PR |
| R11 | Vagas fora do ar | média | baixo | usar as demais da família; registrar |
| R12 | Esta sessão (revisora) cair | baixa | médio | regra dos 45 min da SPEC §00 |

## 5. Gates (Fase 9; qualquer um vermelho = sem merge)
1. `npm run verify` verde (lint, check, test, build dos 2 sites, peso) + E2E (site e pedro) verdes no CI (`verify`, `e2e`, `imagem`, `seguranca-*`).
2. gitleaks limpo no diff; `git check-ignore -v .private/x docs/pedro/.state/x` ok; `git ls-files | rg "^\.private/|\.state/"` vazio.
3. Nenhum dado sensível renderizado (regras 5 e 8): varredura do `dist-pedro` e do `dist` (IPv4, ids, MQTT, termos locais, financeiro).
4. 0 `{{PREENCHER` cru em `dist-pedro/**/*.html`.
5. `noindex, nofollow` em 100% das páginas do `dist-pedro`; `X-Robots-Tag` no nginx (smoke da imagem com Host pedro) e no label Traefik; `robots.txt` `Disallow: /`.
6. ailow.com.br: `diff -r` do `dist/` da `main` × branch = só entradas novas do diário confirmadas, rodapé/`/versoes` (1.18.0) e o que delas deriva (labels, stack, trajetória, feed.json); screenshots antes/depois das 5 principais.
7. Playwright smoke do subdomínio sem erro de console.
8. Lighthouse home do subdomínio ≥ 90 em Performance e Acessibilidade.
9. "autodidata" ≤ 1 no `dist-pedro` (e EN "self-taught" ≤ 1).

## 6. Decisões abertas com default (a EXECUTORA segue o default e registra em PERGUNTAS.md se discordar)
| # | Decisão | Default |
|---|---|---|
| A1 | Publicar candidatas 085–088? | 085 e 086 `confirmado` se os commits do SGI sustentarem e o texto for sanitizado; 087 `fora` (processo, não entrega); 088 `pendente` (sanitizada) |
| A2 | Entradas pessoais (FullCycle, IEL, mídia) visíveis na Ailow? | `visibilidade: [pedro]` para formação/curso/aprendizado pessoal; `[ailow, pedro]` para produto/cliente; `canonical` = ailow quando inclui ailow |
| A3 | E-mail no CTA | selo pendente (sem MX confirmado); WhatsApp como alternativa |
| A4 | Headline | a do `03-posicionamento.md` escolhida pela EXECUTORA; as 3 opções ficam no relatório para o Pedro |
| A5 | Idade, foto, endereço no CV | fora |
| A6 | Ordem das famílias na home | A (FDE) primeiro, depois B, D, C |
| A7 | Lista completa de 72 ferramentas | só na página secundária `/stack/todas` (noindex como todo o site) |
| A8 | Sem resposta da revisora em 45 min | seguir só com todos os gates verdes (SPEC §00) |
| A9 | Ruleset pedir aprovação humana para o merge | não contornar; PR aberto + bloqueio no relatório |
| A10 | Docker local indisponível para o smoke da imagem | confiar no job `imagem` do CI e registrar |
