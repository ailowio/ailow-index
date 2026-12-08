# 00 — Recon (Fase 1) · sessão PLANEJADORA · 2026-12-07

> Somente leitura. Repositório **público**: este arquivo não traz IP, usuário ou hostname do servidor, nem hosts de cliente (a lista completa de hosts está em `.private/recon/hosts.md`, fora do git).

## 1. Stack e build
- **Astro 7.4.12** estático (`output: "static"`, `build.format: "directory"`, `site: https://ailow.com.br`), TypeScript 6.0.3, Biome 2.6.8, Vitest 5.1.0, Playwright 1.65.1 + `@axe-core/playwright` 4.14.0, `@lhci/cli` 0.16.1. Node ≥ 22.12 (`.nvmrc`). Versões exatas. Fontes auto-hospedadas (`@fontsource/barlow`, `barlow-condensed`, `jetbrains-mono`).
- `npm run verify` = `lint` (biome, erro em warning) → `check` (astro check) → `test` (vitest) → `build` → `peso` (orçamento por rota, `scripts/orcamentos-peso.json`).
- Versão atual **1.17.0** (`package.json`, mostrada no rodapé; o workflow `Publicar imagem` recusa tag diferente da versão). CHANGELOG em Keep a Changelog.
- **CLI do Astro confere:** `--config <arquivo>` existe (`node_modules/astro/dist/cli/flags.js`), e o schema aceita `srcDir` e `outDir` (`core/config/schemas/base.js`). Logo, um **segundo build** no mesmo repositório é possível sem dependência nova.

## 2. Rotas do ailow.com.br (src/pages)
`/`, `/sobre`, `/pulse`, `/cloud`, `/consultoria`, `/educacao`, `/na-tv`, `/chao-de-fabrica`, `/vem-ai`, `/trajetoria`, `/como-e-feito`, `/apresentacao`, `/bio`, `/cartao`, `/versoes`, `/explorar` (+ `[slug]`), `/ia-no-seu-negocio` (+ `[setor]`), `/pedro` (Diário de obra = feed), `/pedro/stack`, `/pedro/label/[id]`, `/pedro/feed.json`, `/robots.txt`, `/sitemap.xml`.
Indexação controlada por `src/config/indexacao.ts` (lista `ROTAS_INDEXAVEIS`; um E2E confere que as páginas sem noindex do dist são exatamente essa lista).

## 3. Diário / feed (ADR 002) — o "ailow index"
- Um arquivo por entrada: `src/content/prs/NNN-slug.md`, schema Zod em `src/changelog/esquemas.ts`: `numero` (append-only, **lacunas permitidas**), `titulo` (`tipo(escopo): …`, escopos em `src/changelog/tipos.ts`), `data` (`AAAA` ou `AAAA-MM`; **não pode decrescer** com o número), `estado` (merged|open|closed), `ferramentas[]`/`soft_skills[]` (ids dos catálogos `src/data/ferramentas.json` e `soft-skills.json`), `prova` (`publica` https/rota ou `privada` ≥ 10 chars), `verificacao` (`confirmado`|`pendente`|`fora`), `resumo_dono?`, `status_fato?`.
- **Só `confirmado` entra no build**; **todas** as entradas (inclusive pendentes) passam pelo linter `src/changelog/bloqueio.ts` (IPv4, `ilo.`, fatura `H_…`, `sk-…`, `gh*_…`, JWT, chave privada, AWS, URL Supabase) + lista local `conteudo-bloqueado.local.txt` (fora do git; **não existe hoje** na raiz).
- Estado: **84 arquivos** (001–084). Último `confirmado` = **#082** (projeto final FullCycle). #083 e #084 existem como `pendente`. Candidatas **085–088** fora do git em `docs/execucao/candidatas/` (087 e 088 trazem id de app da Meta, códigos de erro e identificadores de canal: **não publicáveis como estão**).
- **Não existe** campo `visibilidade` nem `canonical`: precisa de mudança de schema (opcional com default, para não mexer nas 84 entradas).
- Outros dados reaproveitáveis (fonte única, ADR 006): `src/data/trajetoria.ts`, `na-tv.ts`, `entrevistas.ts`, `educacao.ts`, `diario.ts`, `versoes.ts`, `chao-de-fabrica.ts`.

## 4. Testes
- `test/*.test.ts` (≈37 arquivos + `test/build`, `test/changelog`, `test/midia`): regras de conteúdo por versão (V02…V18), indexação, deploy-stack, imagem-nginx, CSP, peso, contraste, logo/marca (ADR 001).
- `e2e/*.e2e.ts` (≈25): Playwright em 360 px e 1280 px contra `astro build && astro preview` na porta **4329** (`reuseExistingServer: false`). Um `astro preview` por projeto (L-0012).
- Lighthouse CI (`lighthouserc.cjs`, ADR 009): 6 rotas, mobile, perf ≥ 0,90, a11y = 1, BP/SEO ≥ 0,95; informativo.

## 5. CI e proteção da `main`
- `ci.yml`: `verify`, `e2e`, `lighthouse` (informativo), `seguranca-sca` (npm audit), `seguranca-segredos` (gitleaks), `seguranca-sast` (semgrep), `imagem` (build + container sem root + `scripts/smoke-imagem.mjs` + log JSON), `deploy-test` (cenários do `deploy.sh`/`ssh-entrada.sh` + canário).
- Ruleset `proteger-main` (ativo): PR obrigatório (0 aprovações, **resolução de threads obrigatória**, `require_extra_approval_for_unattributed_changes: true`), merge `squash`/`merge`, sem deleção, sem non-fast-forward, checks obrigatórios **strict** (branch atualizada): `verify`, `seguranca-sca`, `seguranca-segredos`, `seguranca-sast`, `e2e`, `imagem`.
- PRs abertos de terceiros: #47 e #48 (dependabot) — não mexer.

## 6. Pipeline de release e deploy (ADR 004, runbooks `docs/runbooks/deploy.md` e `rollback.md`)
1. PR sobe `package.json` version + CHANGELOG → squash na `main`.
2. Tag `vX.Y.Z` no commit mergeado → `publicar.yml` (build, Trivy, push `ghcr.io/ailowio/ailow-index-web:<tag>`, pacote público).
3. `deploy.yml` (`workflow_dispatch`, input `tag`): job `validar a tag` → job **`implantar em producao` no Environment `producao` (revisor obrigatório = Approve do Pedro; L-0027: o agente NÃO aprova)** → SSH com chave de comando forçado → `ops/deploy/deploy.sh` **da própria tag** → `docker stack deploy -c ops/stack/index.yaml ailow-index` → espera 1/1 + 3 `/health` de dentro do container; falhou → reverte para a tag anterior (exit 20) ou 21.
4. Verificação de fora (no workflow): só `https://ailow.com.br/health`, `/`, HSTS e redirect do `www`.
- Último deploy bem-sucedido: **2026-11-24T04:46Z, run 45328665145, v1.17.0**. Tags: v1.17.0, v1.16.0, v1.4.0…
- Rollback manual em 1 comando: `gh workflow run deploy.yml -f tag=v1.17.0` (depois o Approve).

## 7. Traefik e roteamento (o que o pipeline aplica)
- As **labels do Traefik estão no `ops/stack/index.yaml`** e são aplicadas pelo `docker stack deploy` do pipeline. Logo, **um router novo só para `pedro.ailow.com.br` é aplicado pelo pipeline existente** (permitido pela regra 3; não exige mudança manual de infra).
- Routers atuais: `ailow-index` (apex, TLS, certresolver da variável `CERT_RESOLVER`, middleware `ailow-index-hsts`), `ailow-index-www` (redirectregex + HSTS). Serviço `ailow-index` → porta 8080 do serviço `site` (nginx-unprivileged). Rede externa `${PROXY_NETWORK}`. Variáveis no servidor (`/opt/<app>/index.env`, só nomes no `ops/stack/index.env.example`).
- O Cloud usa no mesmo Traefik os nomes `ailow-web`, `ailow-hsts`: prefixo `ailow-index-pedro-*` evita colisão.
- nginx (`ops/web/nginx.conf`): **um** `server { listen 8080; server_name _; }`, `root /usr/share/nginx/html`, CSP por hash (`include csp-hashes.conf` → `$csp_script_hashes`, política em `ops/web/seguranca.conf`), cache, 405 fora de GET/HEAD, `/health`. Atenção: `add_header` dentro de `location` **não herda** os do `server` (por isso cada location faz `include seguranca.conf`).
- `pedro.ailow.com.br` **hoje**: DNS existe e chega ao Traefik do host; responde **404** com o certificado padrão (TLS inválido) — 2026-12-07 23:42 BRT. Com o router novo, o Traefik pede o certificado ACME na mudança de configuração (L-0033 só morde quando o DNS chega **depois**).
- Hosts da infraestrutura para a linha de base: 12 hosts levantados (5 da Ailow + 7 de cliente/terceiro), lista em `.private/recon/hosts.md`.

## 8. Arquitetura escolhida para o subdomínio (trade-off completo em `DECISOES.md`, D-P01)
**Mesma imagem, mesmo stack, mesmo pipeline; segundo build Astro e roteamento por hostname.**
- `astro.pedro.config.mjs` (`srcDir: ./src-pedro`, `outDir: ./dist-pedro`, `publicDir: ./public-pedro`, `cacheDir` próprio, `site: https://pedro.ailow.com.br`), reaproveitando componentes, tokens e dados de `src/` por import.
- Imagem: `/usr/share/nginx/html` (ailow, inalterado) + `/usr/share/nginx/pedro`; nginx ganha um 2º `server` com `server_name pedro.ailow.com.br` (o atual vira `default_server` explícito).
- Traefik: router `ailow-index-pedro` (Host pedro, TLS, mesmo certresolver, `ailow-index-hsts` + middleware novo `ailow-index-pedro-noindex` com `X-Robots-Tag: noindex, nofollow`) → **mesmo serviço** `ailow-index` (o Traefik repassa o Host).

## 9. Fontes da Fase 0 (só contagens)
| Fonte | Total | Desde 2026-11-24T04:46Z | Pasta/repositório |
|---|---|---|---|
| Claude Code `.jsonl` (`~/.claude/projects`) | 347 | **219** | D--apps 113 · sgi-copel 82 · temporários de scratchpad (e2e clones) 21 · D--videos 2 · ailow-index 2 · outros 2 |
| Cursor `workspaceStorage/*/state.vscdb` | 22 | 3 (alterados) | mapear pelo `workspace.json` vizinho |
| Cursor `globalStorage/state.vscdb` | 1 | alterado hoje | **~14 GB**: não copiar inteiro (D: tem ~25 GB livres; C: ~20 GB) |
| git `D:/apps/ailow-cloud` | — | 209 commits | |
| git `D:/apps/ailow-pulse` | — | 99 commits | |
| git `D:/apps` (raiz, inclui harness) | — | 8 commits | |
| git `D:/apps/ailow-index` | — | 0 | |
| git `…/Ailow Technologies/apps/sgi-copel` (+ 6 worktrees do Cursor em `~/.cursor/worktrees/sgi-copel`) | — | 33 commits (branch `dev` e outras) | |
| git demais repositórios em `Ailow Technologies/**` (cotacionista-ia, jac, outline, portal-cliente-copel, project-jessica, Backup01, IoT) | — | 0 | |
| `D:/apps/_wt-*` (12 pastas) | — | não são repositórios git (só `node_modules`/`apps`) | worktrees já removidas |

## 10. Ferramentas no host local
`gitleaks` instalado (WinGet). `sqlite3` **não** está no PATH: usar o módulo `sqlite3` do Python. `ffmpeg` presente. `gh` autenticado (leitura de runs/rulesets funcionou).
