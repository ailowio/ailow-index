# Relatório de QA (W9) — branch `feat/pedro-subdomain` @ b221128

Somente leitura. Servidores usados (4329/4330 do Playwright; 4331–4333 dos screenshots) estão parados; nenhuma porta em LISTEN ao final.

## Veredito por gate (PLANO §5)

| # | Gate | Veredito | Evidência |
|---|------|----------|-----------|
| 1 | `verify` verde + E2E | **PASSA com ressalva** | `npm run verify`: biome 406 arquivos, 0 erros; astro check 0 erros/0 avisos; vitest 58 arquivos, 1016 testes passam; build dos 2 sites e `peso` (site + pedro) todos "ok". `npx playwright test` (4 projetos): 1585 passed, 44 skipped, 1 failed (`v15-desktop` "/pedro 1440 (2 temas): axe", timeout de 30 s com 7 workers). Reexecutado isolado: 3/3 passam (axe em 9,9 s). Classificação: flake de carga, não regressão. O CI (`e2e`, `imagem`, `seguranca-*`) não foi exercido por mim. |
| 2 | gitleaks / .private fora do git | **PASSA** | `gitleaks detect --log-opts=main..HEAD`: 12 commits, no leaks; `git check-ignore -v` confirma `.private/` e `docs/pedro/.state/` ignorados; `git ls-files` desses caminhos = 0. |
| 3 | Dado sensível renderizado | **PASSA (1 nota)** | `dist-pedro` e `dist`: IPv4 = 0, e-mail cru = 0, telefone/wa.me = 0, valor em R$ = 0. "Copel" só aparece como empresa onde Pedro é sócio-gestor/cliente-zero (cases, CV, trajetória, home); nenhum nome de funcionário ou cliente da Copel. `conteudo-bloqueado.local.txt` não existe no repositório (não usado). Nota: "Marcant Moda Íntima" aparece no `/diario` (entrada #070, já publicada na `main` e em `/cloud`; não é nova). |
| 4 | 0 `{{PREENCHER` | **PASSA** | 0 ocorrências em `dist-pedro` (todos os tipos de arquivo). Os selos "pendente" renderizam (e-mail, ano do MBA). |
| 5 | noindex / robots / X-Robots | **PASSA (parcial na camada de servidor)** | 31/31 HTML com `meta robots noindex, nofollow`; `robots.txt` = `User-agent: *` + `Disallow: /`; nenhum sitemap; `ops/web/seguranca-pedro.conf` e `ops/stack/index.yaml` (middleware `ailow-index-pedro-noindex`) trazem `X-Robots-Tag`. O header real da imagem não foi exercido por mim (sem Docker/smoke); lido em arquivo. Nenhum link do `dist/` para o subdomínio (a única ocorrência de `pedro.ailow.com.br` em `dist/` é texto em `<code>` no `/versoes`). |
| 6 | ailow.com.br inalterado | **PASSA** | `diff -rq` main × branch: 120 linhas. Normalizando versão e hashes, 0 diferenças inesperadas (detalhe abaixo). |
| 7 | Smoke do subdomínio sem erro de console | **PASSA** | Specs `e2e/pedro` (390 e 1440, claro/escuro, axe, 3rd-party = 0) dentro dos 1585 passed; meu script de screenshots (62 capturas pedro) mediu 0 erros de console e 0 rolagem lateral em todas as rotas. |
| 8 | Lighthouse home ≥ 90 | **PASSA** | `npm run lighthouse:pedro` (assertions ok). Home: Performance 1,00 / Acessibilidade 1,00 / Boas práticas 1,00 em 3 de 3 execuções (SEO 0,66 por causa do noindex, fora da meta de propósito). Outras: `/para/fde` perf 1,0 a11y 1; `/cases/pulse` perf 0,95–1,0; `/cv` perf 0,88 (2 de 6 execuções) a 1,0 (melhor das 3 passa a regra "optimistic"). |
| 9 | "autodidata" ≤ 1 | **PASSA** | "autodidata" 0, "self-taught" 0 em `dist-pedro`; "visionário", "apaixonado", "PSM", "passionate", "visionary" = 0. |

## Diferenças em ailow.com.br (`dist/` main × branch)
Arquivos só na main: nenhum. Só na branch: 4 páginas `/pedro/label/{astro,c6-developers,meta-graph-api,openai}/` (ferramentas das entradas novas) — esperado.
Diferem e são **esperadas**:
- 28 páginas que diferem **somente** pela versão do rodapé (1.17.0 → 1.18.0) e/ou hashes: `/`, `/apresentacao`, `/bio`, `/chao-de-fabrica`, `/cloud`, `/consultoria`, `/educacao`, `/explorar/**` (8), `/ia-no-seu-negocio/**` (5), `/na-tv`, `/pulse`, `/sobre`, `/vem-ai`. Zero diferença de conteúdo após normalizar (ressalva: a normalização também mascara hashes de asset; a lista de `_astro` tem a mesma contagem, 20 × 20).
- `/como-e-feito`: Vitest 42 → 58, E2E 25 → 26 e o link do ADR 010.
- `/versoes`: 21 → 22 versões, entrada 1.18.0 (08/12/2026).
- `/trajetoria`: ferramentas 72 → 73, entrada #085 (C6 Developers) no lugar do marco.
- `/pedro`, `/pedro/feed.json`, `/pedro/stack`, `/pedro/label/**`: entradas e contagens novas (13 → 18 PRs de SGI etc.).
**Inesperadas: nenhuma.** Observação cosmética: o `/versoes` mostra `**` literal nas notas (a main já tinha 68; a branch tem 78): padrão pré-existente, agora com mais linhas.

## Números sem fonte
Extração de todos os tokens numéricos das páginas PT (home, cases, para, cv, stack; 620 únicos por página): 456 com correspondência direta em `evidence.json`; os demais estão no feed (`src/content/prs`) ou em `src/data`. Números por extenso conferidos um a um (138 cenários, 15 horas, 10 funções, nove dias, cinco versões, oito teares, três rodadas, 48 itens/quatro versões, 29 cores, 111 min, 16 pedidos etc.): todos em `evidence.json`. Referências "Diário #NNN": os 52 âncoras únicas existem em `/diario`. **Sem fonte: nenhum.** Ressalva: a checagem é por texto/substring, não semântica. As datas 07/01, 06/02, 08/03/2027 dos planos 30/60/90 vêm do conteúdo (`SO-CONTEUDO`) por serem metas futuras, não fatos.

## Achados
Bloqueiam: **nenhum**.

Não bloqueiam:
1. (média) Checklist P17 "contato visível em toda página": o rodapé das páginas pedro só traz "Fundador da Ailow → ailow.com.br"; CV/LinkedIn/e-mail aparecem na home, `/cv` e `/para/*`, não em todas (ex.: `/stack`, `/diario`, `/midia` — não conferi cada uma visualmente).
2. (baixa) E-mail de contato é selo "pendente" na home, CV e rodapés (decisão D-P10, PD aberta com o Pedro); MBA FGV sem ano (selo).
3. (baixa) Flake do axe `/pedro 1440` sob carga (30 s); sugerir `test.slow()` ou menos workers no CI se repetir.
4. (baixa) `/cv` Lighthouse perf 0,88 em 4 de 6 execuções locais (melhor das 3 passa); margem curta.
5. (baixa) `/para/fde` 1440: títulos de seção ("POR QUE EU", "REQUISITOS E EVIDÊNCIAS") encostam no bloco anterior (pouco espaço vertical); no mobile, home e cv sem sobreposição, corte ou rolagem lateral (revisei por imagem home/cv/case Pulse/para-fde e por medição `scrollWidth` em todas as 72 capturas).
6. (info) Não verifiquei: header X-Robots-Tag em contêiner, PDF ≤ 2 páginas (coberto por teste do repositório, não reexecutado à parte), revisão visual de todas as 62 capturas (vi 5; as demais só por medição).

## Checklist de princípios (`01-principios-fontes.md`) nas páginas renderizadas
- Headline sem visionário/apaixonado/autodidata, com função e termos buscados: ok (home).
- 3 provas com número e link para o diário: ok (home: #078, #095, #059). Situação atual e datas no topo: ok ("Sócio-gestor, Copel, 2015–atual · Fundador, Ailow, out/2025–atual").
- Cases com resultado no início, "o que quebrou e como corrigi" e stack ao fim: ok (case Pulse conferido; outros por texto presente). Case de agentes com pendências marcadas: sim.
- `/para/[familia]` com requisitos × evidência (forte/parcial/lacuna) e "o que ainda falta e o plano": ok (`/para/fde`).
- Cargo em inglês no PT ("Forward Deployed Engineer"): ok. Inglês "intermediário-avançado": ok.
- Sem soft skill genérica solta: 0 de "proativo/apaixonado/trabalho em equipe" nas varreduras feitas por mim só para os termos citados acima.
- CV: seções na ordem contato → resumo → competências → experiência → formação/idiomas; sem idade, endereço, foto; "Tecnologias:" ao fim de cada experiência; variantes `/cv/{fde,iiot,produto,automacao}` presentes: ok.
- Leitura de 30 s no celular (390): headline, 3 provas e CTAs acima/próximo da dobra na home: ok.
- URLs curtas e estáveis: ok. Contato em toda página: ver achado 1.
- Stack com 10–15 itens + `/stack/todas`: páginas existem; contagem de itens e níveis não conferida item a item.

Artefatos: `docs/pedro/screenshots/pedro/` (62 PNG), `docs/pedro/screenshots/ailow/{antes,depois}/` (5 + 5 PNG), logs em `.private/qa/`.

## Nota da EXECUTORA (depois da QA)

- Achado "títulos de seção colados no bloco anterior" (/para/fde 1440): corrigido com respiro entre seções só na tela (`@media screen`, para não alterar o CV impresso); verify verde (1016), E2E pedro 408 passed, PDFs regenerados (1 página; 2 na variante de produto).
- Screenshots convertidos de PNG para WebP (qualidade 75) para não pesar no repositório público (27 MB → 14 MB); os dois do `/diario`, com mais de 16 mil px de altura, ficaram só com o topo (2400 px).
- Flake de timeout do axe em `/pedro` 1440 (v15-desktop) sob carga: passa isolado 3/3; se repetir no CI, roda o job de novo e registra.
