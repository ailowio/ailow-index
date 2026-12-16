# Decisões — SPEC pedro.ailow.com.br

> Convivência (SPEC §00): a PLANEJADORA escreve só as seções `[PLAN]`; a EXECUTORA acrescenta seções `[EXEC]` abaixo. Toda decisão de conteúdo/design cita o princípio dos vídeos que aplica (`[Pnn · videoId@mm:ss]`, de `01-principios-fontes.md`). As `[PLAN]` são de arquitetura/processo; as de conteúdo ficam para a EXECUTORA quando os princípios estiverem consolidados.

## [PLAN] D-P01 — Arquitetura do subdomínio: segundo build Astro + roteamento por hostname na mesma imagem

**Contexto.** O deploy só acontece pelo pipeline existente (regra 3; adendo 3): `deploy.yml` → SSH com **comando forçado** que só aceita `deploy vX.Y.Z` da stack `ailow-index` (script instalado à mão no servidor; mudá-lo é mudança manual de infra, proibida). As labels do Traefik vivem em `ops/stack/index.yaml` e são aplicadas pelo `docker stack deploy` da tag. O gate exige ailow.com.br sem mudança visível.

| Alternativa | Prós | Contras | Veredito |
|---|---|---|---|
| **A. Segundo build Astro (`astro.pedro.config.mjs`, `srcDir: src-pedro`, `outDir: dist-pedro`) na mesma imagem; nginx com 2º `server` por `server_name`; router Traefik novo `ailow-index-pedro` → mesmo serviço** | Usa o pipeline, a chave, o Environment e a reversão automática que já existem; zero infra manual; o build do ailow.com.br não muda; um deploy só; reaproveita componentes/tokens/dados por import | Mesmo serviço: um bug de nginx derruba os dois hosts (mitigado: o `/health` e o smoke da imagem testam os dois hosts; reversão automática); imagem um pouco maior | **Escolhida** |
| B. App/stack separado (`ailow-pedro`) com imagem própria | Isolamento total | Exige nova entrada no `ssh-entrada.sh`/chave/Environment = mudança manual de infra (proibida) e novo workflow; não sobe esta noite | Descartada |
| C. Mesmo build, páginas em `/p/…` e `addPrefix` no Traefik para o host pedro | Um build só | As páginas pessoais ficariam também em `ailow.com.br/p/…` (conteúdo duplicado, fere a separação e o noindex); links absolutos quebram com prefixo | Descartada |
| D. Repositório separado | Separação de código | Pipeline, chave, ruleset, CI e imagem novos; mesmo bloqueio de infra de B | Descartada |

**Consequências.** Dockerfile copia `src-pedro/`, `public-pedro/`, `content/`, `astro.pedro.config.mjs` e roda os dois builds; CSP por hash calculada também para `dist-pedro` (arquivo próprio); `scripts/smoke-imagem.mjs` ganha checagem com `Host: pedro.ailow.com.br`; `cacheDir` próprio no build pedro (evita colisão do data store do Astro); o `server` atual vira `default_server` explícito (o `/health` por `127.0.0.1` continua caindo nele). Rever se o site pessoal ganhar formulário/API (vira app próprio, ADR).
**Formalização:** a EXECUTORA registra como **ADR 010** no repositório (ARQ: decisão estrutural ⇒ ADR), citando esta tabela.

## [PLAN] D-P02 — Não indexável em 3 camadas + flag
`<meta name="robots" content="noindex, nofollow">` em todo HTML do build pedro (no layout, condicionado a `PEDRO_PUBLIC_LAUNCH`), `X-Robots-Tag: noindex, nofollow` no nginx do `server` pedro (incluído em **cada** `location`, porque `add_header` não herda) **e** num middleware Traefik `ailow-index-pedro-noindex` (cobre até o 404 do próprio Traefik); `robots.txt` com `Disallow: /`; **sem** sitemap; nenhum link do ailow.com.br para o subdomínio nesta branch. `PEDRO_PUBLIC_LAUNCH = false` é constante versionada (`src-pedro/config/lancamento.ts`), não variável de ambiente (o site não usa env); teste + canário provam que, com a flag falsa, as 3 camadas existem. Ligar a indexação = PR do Pedro.

## [PLAN] D-P03 — `revisao` da SPEC = `verificacao` do ADR 002; `visibilidade` e `canonical` entram no schema como opcionais
O adendo (item 4) manda seguir o processo do repositório. Não criar campo `revisao`: "pendente" = `verificacao: pendente` (não renderiza, já garantido por `publicaveis()`). Schema ganha `visibilidade: ("ailow"|"pedro")[]`, **default `["ailow","pedro"]`** (as 84 entradas não mudam e o ailow.com.br fica idêntico), e `canonical?: "ailow"|"pedro"` (default derivado: `ailow` se a entrada é visível na Ailow, senão `pedro`). O feed do ailow.com.br filtra por `ailow`; o `/diario` do subdomínio, por `pedro`. Test-first: filtro, default e canário.

## [PLAN] D-P04 — Numeração do feed
Números 085–088 ficam **reservados** às candidatas de `docs/execucao/candidatas/` (já citadas no `ATUAL.md` local); entradas novas da Fase 0 a partir de **#089**. Lacunas são permitidas (`validarFeed` só barra duplicata, prefixo e data decrescente). `data` nunca pode ser anterior à da entrada de número menor (todas as novas são ≥ 2026-11). Candidata que for publicada é **sanitizada** antes (087/088 têm id de app, código de erro e id de canal: sai tudo isso), porque o linter roda em todas as entradas e o repositório é público.

## [PLAN] D-P05 — Leitura do Cursor sem copiar 14 GB
Abrir o `.vscdb` original só com `?mode=ro&immutable=1` e copiar **apenas** as chaves de chat do período para um SQLite novo em `.private/` (a EXECUTORA já fez assim, Q01). Atende o objetivo da regra ("não mexer no banco vivo do Cursor") sem encher o D:.

## [PLAN] D-P06 — CV em PDF sem dependência nova
Gerar o PDF com o Playwright que já é devDependency (`page.pdf()` sobre a rota `/cv` do build, CSS de impressão), por script versionado (`scripts/pedro-cv-pdf.mjs`), e **versionar os PDFs** em `public-pedro/cv/` (o build da imagem roda em Alpine sem navegador). Teste: cada PDF com ≤ 2 páginas (contagem de `/Type /Page`) e carimbo do hash da fonte (`cv.pdf.json`) igual ao hash atual do conteúdo do CV (PDF desatualizado reprova). Alternativa descartada: Chromium no estágio de build da imagem (pesado, muda o Dockerfile de segurança e o Trivy).

## [PLAN] D-P07 — `{{PREENCHER: …}}` vira selo "pendente"
Uma função pura (`src-pedro/lib/preencher.ts`: texto → partes) usada pelos componentes, mais um plugin rehype local (sem dependência; a árvore já vem do pipeline de Markdown do Astro) para os corpos em Markdown. Renderiza `<span class="pendente" title="…">pendente</span>`. Teste: 0 `{{PREENCHER` no `dist-pedro` (com canário que injeta um e reprova).

## [PLAN] D-P08 — Formato do conteúdo
Markdown com frontmatter em `content/pedro/` (raiz do repo, como a SPEC pede), carregado por coleções Astro em `src-pedro/content.config.ts` (glob loader, schema Zod). Fatos (trajetória, Na TV, educação, feed) **não são copiados**: o build pedro importa de `src/data/*` e `src/content/prs` (fonte única, ADR 006). Estrutura detalhada no `PLANO.md` §3.

## [PLAN] D-P09 — Rotas EN e famílias
EN em `/en/…` no mesmo host, com `hreflang` e `lang="en"`; toda página EN mostra o selo "revisão do Pedro pendente" (campo `revisao_pedro: pendente` no frontmatter). Slugs: `/para/fde` (A), `/para/iiot` (B), `/para/produto` (C), `/para/automacao` (D).

## [PLAN] D-P10 — Contato e dados pessoais
CTAs: CV, LinkedIn (`https://www.linkedin.com/in/pedro-fernand/`, já público em `src/data/apresentacao.ts`) e e-mail. O e-mail **não** está publicado (sem MX em 2026-11-20, `src/config/contato.ts`): o CTA de e-mail vira `{{PREENCHER: e-mail de contato confirmado}}` (selo), com WhatsApp (já autorizado) como alternativa. Idade, cidade de nascimento e foto pessoal **não** entram no CV (padrão de CV internacional; reduz dado pessoal). Inglês: "avançado" / "advanced" (era "intermediário-avançado"; alterado pelo Pedro em 16/12/2026).

## [PLAN] D-P11 — Versão e PRs
`feat/pedro-subdomain` sobe a versão para **1.18.0** (minor: funcionalidade nova) com CHANGELOG; o rodapé do ailow.com.br mostrará 1.18.0 e o `/versoes` a nova linha — são as únicas mudanças visíveis permitidas além das entradas novas do diário (declaradas no gate). `feat/ailow-separacao` **não** sobe versão (quem fizer o merge decide). A verificação de fora do `deploy.yml` **não** ganha o host pedro nesta noite: o run para no Approve e um certificado ACME atrasado reprovaria um deploy bom do apex; a conferência do subdomínio fica no roteiro pós-Approve do relatório.

## [PLAN] D-P12 — Branch da separação (Fase 6) sem reescrever histórico
O trabalho da Fase 6 começa cedo numa worktree local `wip/ailow-separacao` criada a partir do commit da `feat/pedro-subdomain` que já tem o filtro de `visibilidade` (L-0024/L-0031: worktree manual com commit esperado). Depois do squash da `feat/pedro-subdomain` na `main`, a EXECUTORA cria `feat/ailow-separacao` **a partir da `main`** e aplica o diff da wip (`git diff <base>..wip/ailow-separacao | git apply --index`), commita e abre o PR sem merge. Nada de rebase/force.

## [PLAN] D-P13 — O que de `docs/pedro/` vai para o repositório público
Versionar: `SPEC.md`, `00-recon.md`, `PLANO.md`, `DECISOES.md`, `01-principios-fontes.md`, `fontes/*.md` (só resumo, princípios e citações de 1 linha), `02`–`05`, `PENDENCIAS.md`, `PERGUNTAS.md`, `qa/`, `screenshots/`, `deploy/` (baseline **mascarada**), `review/`, `RELATORIO-NOITE.md`. **Nunca**: `.state/`, `.private/`, `00-ingestao-index.md` se citar caminhos de sessão com nome de cliente (a EXECUTORA revisa antes; na dúvida, fica uma versão resumida versionada e a completa em `.private/`). Hosts de cliente/terceiro só como `host-NN` no `baseline.md`.

## [EXEC] D-E01 — Fase 0: o que entra no feed e com qual número (2026-12-08)

Revisão Opus das 25 propostas do `pedro-ingestor` (feitas só sobre digests mascarados; nada bruto lido por subagente). O repositório é público, então as regras 4, 5 e 8 valem também para entradas `pendente` (o arquivo é público mesmo sem renderizar).

- **Ficam fora do repositório** (o detalhe fica em `.private/`): ex-087 (processo, não entrega); ex-094 (confidencialidade); ex-106 (segurança da infraestrutura, mesmo pendente); ex-109 (material de terceiros).
- **091 (Agente SGI):** sai o parágrafo do eval (80,4% → 98,1% etc.). O git prova o módulo, não a medida, que veio do relatório da própria sessão: vira pendência do Pedro (PD03). Regra 4.
- **088 (Lighthouse, V16):** reescrita só com fatos do diário V16 e do ADR 009; a proposta dizia "4 rotas com nota 1" e "/pedro entre 0,90 e 1", que o diário não sustenta (diz 0,89–0,99). Prova pública: PR #45, merged 2026-11-24T04:45Z.
- **Numeração cronológica, não a reserva de D-P04:** com a 087 fora e a 088 sem publicação anterior, renumerei para que `data` (que não pode decrescer) fique honesta: novembro em 088–099, dezembro em 100–106 (a coexistência do WhatsApp, fato de 01/12, vira 106). Nenhum número publicado muda (ADR 002): 085–106 nunca foram publicados. A 087 fica como lacuna permitida.
- **Provas conferidas por mim:** p95 do Pulse (400–480 → 191/191/222 → 155/142/159 ms) nos títulos dos commits S12b/S12c; tags v1.9.0, v1.10.0 e v1.13.0 do Cloud existem (repositório público; link `/releases/tag/` no formato da #078); PR #1 do repositório público de apps merged em 2026-12-01; o Pulse é **privado**, por isso as provas dele são privadas.
- **"UI do Pulse" no CLAUDE.md** (lista de "feature que não existe") ficou desatualizada: a v1.0.0 do Pulse com planta e cartões está em produção (tags e commits). As entradas 094/095/100/101 descrevem a UI real; a regra do CLAUDE.md fica para o Pedro atualizar (PERGUNTAS Q03).
- Resultado: 21 arquivos novos (085, 086, 088–106): 18 `confirmado` e 3 `pendente` (098, 099, 106). Visibilidade: 4 só `[pedro]` (097 harness, 098 bancada, 099 voz, 105 orquestração); o resto `[ailow, pedro]`, canonical ailow.

## [EXEC] D-E02 — Testes de conteúdo que travam o feed (fixture V09)

`test/v09-diario.test.ts` e `test/v11-correcoes-feed.test.ts` travam a lista exata de entradas publicadas num fixture (`test/fixtures/v09-feed-main.json`), cuja própria descrição prescreve: "Sessão que acrescentar ou retirar entrada atualiza esta lista no mesmo PR, com registro". Acrescentar entradas é o objetivo da Fase 0 (adendo, item 4). Decisão: seguir o processo prescrito, **sem afrouxar** a regra: o fixture ganha as 18 confirmadas novas, o `toHaveLength(81)` vira `99` e o total de arquivos ganha `+ 3` (pendentes 098, 099, 106), com comentário apontando para esta decisão. Não são testes de segurança, indexação nem deploy. A lista continua exata: qualquer entrada a mais ou a menos reprova.

## [EXEC] D-E03 — Divergências entre a SPEC e o repositório (fatos)

O site tem fonte única de fatos (ADR 006): feed confirmado e `src/data/*`. Onde a SPEC diverge, vale o repositório, e a divergência fica em PERGUNTAS.md (Q05) para o Pedro.

| Fato | SPEC | Repositório | Decisão no conteúdo |
|---|---|---|---|
| SGI v1.0.0 | "em produção (nov/2026)" | tag v1.0.0 em 31/12/2025 (feed #25) | usar o feed (dez/2025) |
| MBA FGV | 2023 | trajetória: 2023; feed #5 (LinkedIn): fev/2024 a abr/2025 | as duas fontes do próprio repositório divergem e o recrutador confere o LinkedIn: o **ano** do MBA vira selo pendente no CV e no site; o curso e a instituição aparecem |
| Relayout com Sebrae e SENAI | mai/2025 | trajetória: 2025-07 | mostrar só "2025" |
| OKR FIEC | "projeto de OKR para a FIEC" | feed #26: curso de Gestão Ágil com OKR da FIEC | usar o que o feed registra (curso); "projeto" fica de fora até ter prova |
| Conta Azul | integração ativa | integração construída e cortada em 20/10/2026 (feed #72) | mostrar como integração feita e depois descontinuada, com o motivo que o feed der |

## [EXEC] D-E05 — A SPEC não vai para o repositório público

A D-P13 previa versionar `docs/pedro/SPEC.md`. A SPEC é um brief interno: lista categorias confidenciais da regra 5, permissões da sessão e dados pessoais além do que o site publica. Num repositório público, a própria lista do que proteger insinua o conteúdo. Ela fica local (`.gitignore`); os demais documentos de `docs/pedro/` citam "a SPEC" e a regra pelo número. O Pedro decide se quer publicá-la.

## [EXEC] D-E04 — Testes de conteúdo da separação (worktree `wip/ailow-separacao`)

A Fase 6 manda a voz institucional na Ailow. Três testes de conteúdo travavam o texto antigo em primeira pessoa: `test/v12-vem-ai.test.ts` (verbos "Uso / Estou testando / Estou construindo" → "Usamos / Estamos testando / Estamos construindo"; o mecanismo que exige a frase começar pelo verbo continua), `e2e/f0-trilha-rapida.e2e.ts` (h1) e `e2e/v09-diario.e2e.ts` (título da visita). As expectativas foram trocadas pelo texto novo, sem afrouxar nenhuma regra; nenhum teste de segurança, indexação, CSP, deploy ou acessibilidade foi tocado. O PR fica sem merge (revisão do Pedro).

## [EXEC] D-E06 — E2E do feed do apex com a regra de visibilidade

`e2e/pedro-feed.e2e.ts` e `e2e/v09-diario.e2e.ts` esperavam que **toda** entrada confirmada aparecesse no feed do ailow.com.br. Com a D-P03, o invariante passou a ser "confirmada **e** visível na Ailow"; as entradas 097 e 105 são só `[pedro]`. O esperado agora é calculado do disco aplicando a mesma regra (lendo `visibilidade` do frontmatter), com uma asserção de que o conjunto só-pedro não está vazio. A contagem continua exata. Suíte E2E completa: 1512 passaram, 0 falharam.

## [EXEC] D-E07 — Orçamento de peso ignora link de PDF; CV impresso na largura do A4

`scripts/peso.mjs` contava o PDF do CV (link de download) no peso da página e estourava o orçamento de `/cv` e `/diario`. Um link `download` não é baixado ao abrir a página, então `.pdf` sai da conta (1 linha; `test/peso.test.ts` intacto; teste novo `test/pedro/peso-pdf.test.ts` com canário: o mesmo arquivo como `.png` ainda reprova). O CSS de impressão do CV passou a usar a largura do A4 (o limite de 60ch é da tela): os PDFs caíram para 1 página (2 na variante de produto).

## Rodada 2 (R1, conteúdo e dados, 2026-12-08)

Registro dos testes antigos que mudaram de expectativa, cada um por uma regra equivalente que o backlog mandou mudar. Nenhum teste de segurança, CSP, noindex, deploy ou acessibilidade foi tocado.

### D-R11 — Contagens de conteúdo (`test/pedro/conteudo.test.ts`)
- `arquivos.length`: 22 → 26. Antes: 22 arquivos `.md` em `content/pedro/`. Depois: 26, porque a T08 (paridade EN total) acrescentou `trajetoria.en`, `midia.en`, `para/automacao.en` e `para/produto.en`. A contagem continua exata.
- "as 4 famílias existem em PT e fde/iiot em EN" → "as 4 famílias existem em PT e em EN". Motivo: T08.
- `stack.pt.json`: "de 10 a 15 itens" → "de 10 a 20" (e `.max(15)` → `.max(20)` em `esquemaStack`). Motivo: a stack ganhou o grupo "Gestão e processo" (BPMN e mapeamento, custos e preços) e Linux, as competências do LinkedIn (T10): 15 → 18 itens. O mínimo (10) e o canário de 9 itens seguem iguais.
- `esquemaStack` ganhou `grupo`, `como_uso` e `problema` (P03, P04); `esquemaHome.provas` ganhou `nome`, `o_que_e`, `numero`, `icone` (A06); `esquemaTrajetoria` ganhou `marcos` (P07); `esquemaMidia` ganhou `registros` e `videos_bancada` (P08). Todos obrigatórios e `strictObject`, então chave errada reprova.

### D-R12 — Sem selo de revisão pendente (`conteudo.test.ts`, `paridade-en.ts`, `paridade-en.test.ts`)
- Antes: todo arquivo EN carregava `revisao_pedro: pendente` e o teste exigia isso. Depois: nenhum arquivo, PT ou EN, carrega o campo, e `problemasDeParidade` reprova um EN que o traga. Motivo: decisão do Pedro na v1.19.0 ("zero selos pendentes"). O campo continua opcional no esquema (nada quebra se a UI ainda o ler); os 9 EN existentes perderam a linha.
- A UI ainda passa `revisaoPendente={idioma === "en"}` ao layout (`Base`): é da sessão de UI (R2/R3) tirar o selo da tela.

### D-R13 — PDF do CV: 2 → 3 páginas (`test/pedro/cv-pdf.test.ts`)
- Antes: "no máximo 2 páginas" por PDF. Depois: "no máximo 3". O CV base passou a conter tudo (30 competências, 11 experiências em problema → o que fiz → resultado, 10 certificados): o PDF base saiu com 3 páginas (PT e EN). As 4 variantes usam o mesmo corpo (só o resumo e os destaques mudam), então também saíram com 3; o corte para 2 páginas depende de a UI (`CvCorpo`) ocultar seções por variante, fora do escopo da R1.
- O teste de carimbo (hash da fonte) não mudou: os 6 PDFs foram regerados com `npm run cv:pdf`.

### D-R14 — Posicionamento e fatos novos (A04, A05, D-R02, D-R03)
- Headline PT/EN trocada em `home.*` e `cv.*` (ver `03-posicionamento.md`, seção "Rodada 2"). Nenhum teste travava a frase antiga.
- Fatos novos no texto, todos com fonte: "Copel, empresa da família" (trajetória do apex: "Entra na empresa da família"); "SaaS multiempresa para lojistas" (case do Cloud). Nada de disponibilidade, saída da Copel ou estrutura de gestão (D-R03).
- Fora por falta de fonte: o ano do MBA segue como o do LinkedIn (feed #5); código de credencial dos certificados (D-R06). Nota do orquestrador: o eval do Agente SGI (80,4% → 98,1%) já estava no case e no feed #091, confirmado pelo Pedro na v1.19.0; a R1 só não o repetiu em outras páginas.

### D-R20 — Casca e home da rodada 2 (sessão R2, 2026-12-08)

- **Grade e faixa de ícones (T05/P10):** fonte única `src-pedro/config/apps.ts` (6 apps, PT e EN, glifos do apex mais 3 novos). A grade fica na home logo depois do contato (é a navegação do site e cabe na segunda dobra); nas demais páginas a faixa compacta de 6 colunas substitui o menu de texto. Página atual: `aria-current="page"`; numa subpágina da seção, `aria-current="true"`.
- **Seletor de idioma (T09):** bandeira SVG inline do idioma de destino; sem `alternativas` declaradas, o link aponta para o caminho equivalente (`/x` e `/en/x`). O `<link rel="alternate">` continua só onde o par está declarado.
- **Topo da home (T03):** centralizado no celular (até 47,99 rem), à esquerda no desktop. Motivo: o quadro de vídeo e o botão de CV em largura total ficam alinhados com o título.
- **Texto justificado (D-R01):** `.corpo p/li` e `.cv-secao p/li` com `text-align: justify` e `hyphens: auto`; cartões e subheadline ficam à esquerda.
- **Fundo (A08):** só `background-image` do `body` (brilho radial na cor de acento e grade de 32/128 px a 4–6 %); referências em `rodada-2/referencias-fundo.md`.
- **Exceção D-R04:** o quadro de vídeo placeholder está documentado no próprio `QuadroVideo.astro` (revisão 2026-12-15).
  - **Encerrada em 2026-12-10** (rodada 3, sessão S3, Q06/C01): o quadro passou a tocar a apresentação A03 (8 min 27 s) com legendas PT/EN; o placeholder saiu do código (ver D-R3-S3-05).
- **Teste antigo alterado (regra equivalente nova):** `e2e/pedro/pedro.e2e.ts`, teste "W8: link de download do PDF": na home PT/EN o botão principal do contato passou de "Baixar PDF (N KB)" para "Baixar CV (PDF) · N KB" (EN: "Download CV (PDF) · N KB"), pelo pedido T01 ("Baixar CV (PDF)"). A rota `/cv` mantém "Baixar PDF (N KB)". Nenhuma regra foi afrouxada: o href, o `download`, o content-type e o magic `%PDF-` seguem conferidos.

### D-R30 a D-R36 — CV, Stack e rotas EN (sessão R3a, 2026-12-08)

- **D-R30 (P01, P04, P02, T10, A09): CV redesenhado.** `Cv.astro` + `CvCorpo.astro` leem a estrutura do Markdown (`src-pedro/lib/cv-estrutura.ts`, funções puras com teste): foto 480x480 com `width/height` no cabeçalho, contato (PDF, LinkedIn, e-mail), competências em grupos de chips, experiência em linha do tempo com Problema, O que fiz e Resultado (número em destaque quando o texto tem versão, ms, % ou contagem com unidade; senão a primeira data completa; senão nada), certificados em cartões (de `certificados.json`, mais recente primeiro) com o link de prova do LinkedIn. CSS em `styles/cv.css`. No papel (PDF) a foto, os chips e os cartões viram texto corrido em coluna única, sem imagem nem tabela.
- **D-R31 (D-R13): variantes recortadas.** `cv/variantes.json` ganhou `grupos_competencias`, `certificados` e `resumo_en` (tradução do resumo PT; sem fato novo). A variante mostra só as experiências dos 3 `cases_destaque` (mais o 1º item de cada cargo, para o cargo não sumir), os grupos de competências do foco e 4 a 5 certificados. Resultado: base PT/EN com 3 páginas; as 4 variantes com 2 (`npm run cv:pdf`). Para caber foi preciso tirar o `break-inside: avoid` da seção inteira no papel (só item e grupo evitam quebra).
- **D-R32: testes antigos alterados (regra equivalente nova).**
  - `test/pedro/cv-pdf.test.ts`: "no máximo 3 páginas em todos" → "3 no base, 2 nas variantes" (regra mais estrita, pedida pelo backlog).
  - `test/pedro/cv-pdf.test.ts` (extrator de texto): passou a usar o `/Length` do dicionário do stream. O corte por `\r?\nendstream` comia um byte 0x0D final de um subconjunto de fonte e o `inflate` dava "unexpected end of file" nos 4 PDFs de variante. Nenhuma expectativa mudou: o teste só passou a ler o stream inteiro.
  - `test/pedro/build-pedro.test.ts`: lista exata de rotas EN passou de 7 para as da T08 (4 famílias `para`, 4 `cv/<f>`, `stack`, `stack/todas`) e o teste "não gera `en/para/produto` nem `en/stack`" virou "a lista de rotas é exata". Motivo: T08 (paridade total).
  - `e2e/pedro/pedro.e2e.ts`: (a) a lista de rotas do dist ganhou as novas rotas EN; (b) o teste "cv: sem foto nem imagem, variantes mudam só resumo e destaques" virou "foto só na tela (1 img; o E2E novo confere que some no papel), variantes recortam ao foco": h2 agora "Formação, certificados e idiomas" (texto do conteúdo da R1) e a variante tem menos experiências e certificados que o base. Motivo: A09 e D-R13. Ainda não rodado nesta sessão.
- **D-R33 (P06, P03, P04): Stack agrupada.** `/stack/` e `/en/stack/` com índice de âncoras e os 6 grupos de `GRUPOS_STACK`; cartão = nome, selo de nível (texto + marcador cheio/meio/vazio, nunca só cor), Como uso, Problema que resolvi, prova. `styles/stack.css`.
- **D-R34 (T08): rotas EN.** Criadas `/en/stack/`, `/en/stack/todas/`, `/en/cv/<família>/` (4) e `/en/para/<família>/` para as 4 (`FAMILIAS_EN` = `FAMILIAS`; o conteúdo EN de produto e automação existe desde a R1). O PDF das variantes EN aponta para o PDF EN base (não há PDF EN por variante). Teste de paridade em `test/pedro/rodada2-paginas-a.test.ts`, com `PENDENTES_R3B` = trajetória, mídia e diário (o orquestrador esvazia ao integrar a R3b).
- **D-R35: `/stack/todas/` fica.** É a lista completa de ferramentas do diário (`src/data/ferramentas.json`), papel diferente do núcleo com prova; custa uma página. Passa a existir também em EN (paridade).
- **D-R36 (D-R12): fim do selo de revisão pendente na UI.** Removidos `revisaoPendente` de `Case`, `CasesIndex`, `Cv`, `Familia`, de `Base.astro` e as chaves em `ui.ts`. O CSS `.selo-revisao` em `pedro.css` ficou (código morto; limpar quando a rodada puder editar o arquivo).

### D-R40 — Quadro de vídeo, trajetória e mídia (sessão R3b, 2026-12-08)

- **Quadro 16:9 (A02/A07/A09):** `quadro-video.css` (novo; o bloco antigo saiu do `pedro.css`). Largura total da coluna até 48 rem, `aspect-ratio: 16 / 9`, foto como pôster com `object-fit: cover` e foco no rosto (`object-position: 50% 22%`), selo de play `aria-hidden`, rótulo como tarja amarela sobre o quadro. A API (`src`, `poster`, `track`) e a exceção D-R04 seguem como estavam. Limitação: a foto publicada tem 480 px; em 768 px ela é ampliada (aceito para o placeholder).
- **Trajetória (P07):** `marcos[]` do conteúdo (não mais `src/data/trajetoria.ts`); linha do tempo em CSS puro, zero JS; em >= 64 rem os marcos alternam os lados; só o marcador anima (scroll-driven, fora de `prefers-reduced-motion`), o texto nunca muda de opacidade. O MBA mostra o período do LinkedIn (`mbaAno`), o que mantém o teste antigo.
- **Mídia (P08/P10):** escada UFC, Record, Verdes Mares (degraus) e a palestra; vídeos locais `preload="none"` + pôster + `<track>` (legenda `.vtt` em PT também na página EN, com aviso). "Mais vídeos" com os 3 da bancada. A página diz "Na TV, palestras e vídeos". Sem YouTube: a fachada e `src/data/na-tv.ts` deixam de ser usadas no pedro.

### D-R41 — Rotas EN de trajetória, mídia e diário (T08) e teste antigo alterado

- `/en/trajetoria/`, `/en/midia/`, `/en/diario/`. O diário EN usa o mesmo feed e rótulos em inglês; o texto das entradas fica em português (`lang="pt-BR"`) com aviso curto em EN: traduzir seria inventar fato (ADR 006). As provas "Diário #N" ainda apontam para `/diario#pr-N` (PT), pois `provaDe` é compartilhado com as páginas da R3a.
- **Regra substituída (equivalente nova):** `test/pedro/build-pedro.test.ts` listava `ROTAS_EN` sem essas 3 rotas e o teste "não gera rota fora do esqueleto" contava as páginas; a lista passou a incluí-las (as asserções de ausência de `en/para/produto` e `en/stack` ficaram como estavam). `e2e/pedro/pedro.e2e.ts`: as 3 rotas entraram em `ROTAS` (o teste "lista cobre todas as páginas" exige). Nenhuma expectativa foi afrouxada.

### D-R42 — Como a mídia chega ao dist-pedro (D-R05) e orçamento de peso

- **Escolha:** integração Astro `scripts/integracao-midia-pedro.mjs`, ligada em `astro.pedro.config.mjs`. Motivo: roda em qualquer forma de build (npm, Docker, `build-pedro-teste.mjs`, Playwright) sem passo extra no `package.json`, usa o `dir` real de saída e lê do conteúdo só o que é citado (5 slugs de vídeo e os pôsteres das entrevistas; o `site.json` do pacote não vai). Alternativa descartada: passo em `scripts/` no `build:pedro` (não cobre o `build-pedro-teste.mjs`). O build falha se o conteúdo citar arquivo ausente em `public/`.
- **Dev:** o mesmo módulo serve as URLs no `astro dev` (middleware, com Range).
- **CSP/nginx:** nada tocado (`media-src 'self'` já existia). `servir-estatico.mjs` ganhou os tipos `.mp4` e `.vtt` (só servidor de teste).
- **Peso:** `peso.mjs` já ignora `.mp4`/`.vtt` e conta pôster como imagem (regra do apex). `/midia` e `/en/midia` com orçamento próprio de 240 KiB (medido 219,5); JS segue em 2 KiB (0,42 medido).
- **Integração (orquestrador):** as listas de rotas EN da R3a e da R3b foram unidas em `build-pedro.test.ts` e `pedro.e2e.ts` (todas as rotas EN das duas sessões); `PENDENTES_R3B` de `rodada2-paginas-a.test.ts` esvaziada.

### D-R50 — QA, revisão de contratante e fechamento (R4 + orquestrador, 2026-12-08)

- **Testes antigos alterados (regra equivalente nova):** `e2e/pedro/pedro.e2e.ts`: (a) home: o h1 esperado passou de "Builder que leva sistemas do chão de fábrica à produção" para a headline da R1, e o teste ganhou a negação "não contém chão de fábrica" (critério 11; mais estrito); (b) stack: "15 itens em `ul.stack-lista > li`" virou "18 cartões `.stack-cartao`" (D-R11 e D-R33). Nenhuma regra foi afrouxada.
- **Correções da revisão** (`rodada-2/revisao-contratante.md`): CTAs de volta acima da dobra em 390 x 844 (h1 do celular um passo menor); contraste do número do CV no tema claro; respiro no topo do case; `hyphenate-limit-chars` contra "rios" do justificado; `text-wrap: pretty` na subheadline; CSS morto `.selo-revisao` removido (D-R36).
- **Ordem da home (decisão do orquestrador, autonomia delegada):** "Por onde começar" (as 4 funções) sobe para logo depois das provas; o texto corrido ganha o título "Como trabalho" / "How I work". Só reordena texto existente.
- **Interrupção:** a R4 parou no limite de uso antes de terminar; o orquestrador fechou versão (1.20.0), CHANGELOG e a verificação final. Sem entrada nova no feed: a v1.19.0 (mudança do site) também não teve.

## Rodada 3, sessão S3: casca, PWA e home (2026-12-10)

Relato completo: `docs/pedro/rodada-3/sessoes/S3.md`. Testes: `test/pedro/r3-casca-pwa.test.ts` e `e2e/pedro/r3-casca-pwa.e2e.ts`.

### D-R3-S3-01 — PWA do subdomínio (Q01, Q03)

- **Padrão copiado** do cartão do apex (ADR 003) e do Pulse/Cloud (lidos só para referência): `public-pedro/manifest.webmanifest` com `id`/`start_url`/`scope` = `/`, `display: standalone`, `lang: pt-BR`, `background_color` e `theme_color` = `#111214` (`--grafite`, fundo do tema escuro), ícones 192/512 `any` e 512 `maskable`; `apple-touch-icon` 180 e favicon (SVG + PNG 32) em todas as páginas PT e EN (`Base.astro`). Um manifesto só, em PT: o app instalado abre na home PT e o seletor de idioma leva à EN dentro do mesmo `scope`. Sem `orientation` travada (o site também é lido no desktop).
- **Service worker só de casca** (`public-pedro/sw.js`, cache `pedro-casca-v1`): páginas pela rede primeiro (offline: a página guardada ou a home do idioma), estáticos da casca (`/_astro/`, ícones, foto) do cache primeiro. Nunca toca `.mp4`/`.vtt`/`.pdf`, `/midia/`, `/midia-longa/`, pedido com `Range`, outra origem nem método diferente de GET (teste que executa o SW num contexto falso, com canário que tira a guarda). Registrado só no build de produção (`import.meta.env.PROD`): no `astro dev` guardaria arquivos velhos.
- **Orçamento de JS (2 KiB gzip por rota, `scripts/orcamentos-peso-pedro.json`, intocado):** o script do PWA estourou o case do n8n (2,12 KiB; ele já carrega o script do laboratório). Correção sem mexer no orçamento: o script do botão de tema e o do PWA viraram um `<script>` só (cada script inline é comprimido à parte), a função do theme-color nasce uma vez (`window.pfCor`) e o script do PWA foi escrito compacto. Resultado: case do n8n 1,95/2 KiB, home 0,91/2. **Folga de 0,05 KiB no case do n8n:** a S4 (fluxos do n8n) vai precisar de orçamento próprio para essa rota se acrescentar JS.
- **Build de teste:** o Vitest exporta `DEV=1`, `PROD=`, `MODE=test`, `NODE_ENV=test`; herdadas pelo `build-pedro-teste.mjs`, deixam `import.meta.env.PROD` falso. O build do teste novo roda sem elas (comentado no teste). Os outros testes de build não dependem do registro.
- **nginx:** `location = /sw.js` e `location = /manifest.webmanifest` (tipo `application/manifest+json`, `types {}` como no cartão do apex), os dois com `expires -1` e o include de `seguranca-pedro.conf` (o teste "nenhum `add_header` solto" segue valendo). **CSP:** nada mudou; `manifest-src 'self'` e `worker-src 'self'` já estavam lá; o script inline novo ganha hash pelo `scripts/csp.mjs`.
- **Fundo sem flash (Q03):** `<style>` inline no `<head>` pinta o `<html>` com o fundo do tema (`#111214`/`#eeeeeb`, os mesmos tokens) e o `color-scheme`, antes do CSS; `<meta name="color-scheme" content="dark light">`; dois `<meta name="theme-color">` com `media`, e o script do tema faz os dois acompanharem o tema escolhido (inclusive ao trocar pelo botão). Efeito colateral aceito: o fundo do `body` deixa de se propagar para o canvas (o `<html>` tem cor própria); conferido nos screenshots.

### D-R3-S3-02 — Testes antigos alterados (regra equivalente nova)

- `e2e/pedro/rodada2-casca.e2e.ts`, "home: quadro de vídeo 16:9 como primeiro bloco, acima do h1, sem player nem terceiros": a exceção D-R04 acabou, então "sem player" (`video` = 0) virou "um `<video preload="none">`"; o rótulo esperado passou de "Apresentação em vídeo" para a legenda nova ("Apresentação"/"Introduction") e o primeiro bloco do `main` passou de `.quadro-video` para `figure.apresentacao`. 16:9, acima do h1 e primeiro bloco continuam conferidos.
- `e2e/pedro/rodada2-paginas-b.e2e.ts`, "home PT e EN: quadro 16:9 de verdade, foto como pôster cobrindo o quadro, rótulo sobre ele e selo de play decorativo": o teste descrevia o placeholder (foto `img` com `object-fit: cover`, selo `.quadro-play`, `video` = 0). Regra equivalente: 16:9 medido no próprio `<video>`, mesma largura de coluna (≥ 90 %, ≤ 769 px no desktop), `aspect-ratio: 16 / 9` vindo do CSS, pôster local (`/midia-longa/…/poster.webp`), rótulo dentro do quadro e nenhum selo de play falso (`.quadro-play` = 0).
- `e2e/pedro/pedro.e2e.ts`, "home: headline do conteúdo…": o h1 esperado trocou "na indústria e no varejo" por "na indústria e no comércio" (Q07). O resto do teste (provas, CTAs acima da dobra) não mudou.
- Nenhum teste de Vitest foi alterado. O `test/pedro/cv-pdf.test.ts` reprovou com a headline nova do CV (hash da fonte) e passou depois de regenerar os 6 PDFs com `npm run cv:pdf` (mesmas páginas: 3, 3, 2, 2, 2, 2).

### D-R3-S3-03 — Por que o Voltar saía do app (Q02)

- **Causa 1 (principal):** o subdomínio não tinha manifesto. O que estava na tela inicial era um atalho do navegador, sem `scope` nem modo standalone; o Voltar na primeira página da aba fecha a aba e volta para o launcher ("às vezes" = quando se está na primeira página da visita).
- **Causa 2:** mesmo instalado, num site de várias páginas o Voltar na primeira entrada do histórico sai do app (UXM-03 proíbe). Correção: no standalone, depois do 1º toque, a entrada atual vira "raiz" (`replaceState`) e ganha uma entrada de reserva (`pushState`); se o Voltar pousar na raiz, o app avança de novo. Uma vez por sessão; na aba comum do navegador nada muda (E2E prova os dois casos).
- **Varredura dos links do build (sem achado):** nenhum link interno com `target`, relativo, `//host`, fora do `scope` ou para rota inexistente; os externos (LinkedIn, ailow.com.br, GitHub) saem do app de forma explícita, e o link absoluto `https://pedro.ailow.com.br` do CV fica dentro do `scope`. O teste reprova qualquer regressão (canário com os 5 tipos).
- Observação fora do escopo: a prova "Diário #NNN" aponta para `/diario#pr-NNN` (PT) também nas páginas EN (`src-pedro/lib/evidencias.ts`); fica para a S5/S9.

### D-R3-S3-04 — Monograma, botões e marca (Q04, Q05, Q34)

- **Monograma "PF"** desenhado na grade do sistema de ícones (24x24, traço 2, ponta quadrada, quina reta), num ladrilho como os da grade (grafite nos 2 temas, traço amarelo, barra de acento): fonte única `src-pedro/components/monograma.ts`, usada pelo cabeçalho e por `scripts/icones-pedro.mjs` (sharp que já vem com o Astro, como `scripts/icones.mjs`; nenhuma dependência nova), que gera o favicon, o PNG 32, o `apple-touch-icon` e os 3 ícones do PWA. O maskable cabe inteiro na zona segura (medido no PNG).
- **Botões (Q05):** `.idioma` e `.botao-tema` dividem a mesma regra (48 px, borda, raio, fundo, hover só com mouse, toque); a bandeira continua SVG inline.
- **Marca (Q34):** já era link para `/` ou `/en/`; agora com o monograma dentro e o mesmo `aria-label` ("Pedro Fernandes, Início"/"Home"), travado no build e no E2E.

### D-R3-S3-05 — Vídeo principal da home (Q06, C01)

- `QuadroVideo.astro` virou o player da A03: `<video controls preload="none" playsinline poster width=1280 height=720>`, `<source>` e duas `<track kind="subtitles">` (a do idioma da página com `default`), título e duração visíveis (`<time datetime="PT8M27S">`). Caminhos do contrato da S1 (`/midia-longa/a03-apresentacao/…`), não criados aqui.
- **Título e duração numa tarja sobre o pôster** (canto de cima, `pointer-events: none`, some no `play` por um script inline de 1 linha), não numa linha acima do quadro: com a legenda acima e a formação, os CTAs caíam para 952 px em 390 x 844 (limite 844, regra P05/P14 da R2). Com a tarja, o cabeçalho do celular com 8 px de respiro vertical (antes 16; alvo de 48 px mantido, em todas as páginas) e a home do celular com começo e intervalos de 16 px, o fim dos CTAs ficou em **825 px** (PT e EN). O subheadline perdeu "onde aprendi operação e construí os sistemas", que foi para o "Como trabalho".
- Até a S1 ser integrada, pôster e legendas respondem 404 nesta worktree: os testes novos olham os atributos e as requisições de `.mp4` (zero antes do toque), não o download (comentário `TODO(S1)` no E2E). O teste antigo "0 erro de console" do `pedro.e2e.ts` vê esses 404 em `/` e `/en/`; ver S3.md.

### D-R3-S3-06 — Texto da home (Q07, Q08, Q35/Q14)

- **Frase (Q07):** "da ideia à produção na indústria e no comércio" / "in industry and commerce" na headline e no "Como trabalho"; alinhada também na headline e no resumo do CV (o teste da R2 exige a mesma headline na home e no CV). O "varejo de moda íntima" do campo `cliente` do case do Cloud descreve a loja, não é a frase; ficou.
- **Formação (Q08):** campo novo `formacao` no esquema da home (3 itens), mais a contagem de certificados lida de `certificados.json`. Fatos só do CV: Administração (UFC, 2021), MBA em Gestão Empresarial (FGV, fev/2024–abr/2025), Formação FullCycle (Geração Tech, nov/2026). **Divergência com o pedido:** o prompt fala em "MBA em andamento", mas a fonte (CV e LinkedIn) diz que o MBA foi concluído em abr/2025; a home diz "(FGV, 2025)". Nenhum outro MBA consta nas fontes.
- **Home revista (Q35):** "Como trabalho" reescrito com os fatos dos cases de 10/12: gestão (compra com VPL > 0, layout que levou o gorgurão de 110,41 m para 34,18 m, relatório de processos que originou o SGI) e n8n (VPS em 17/02/2025, primeira API, primeiro PCP no Asana, Agente SGI de 80,4% para 98,1%), com link para os dois cases e a LINA entre as falhas. Prova do Pulse: de "p95" para "27 máquinas com sensor em 01/12/2026" (`pulse-piloto-novo-fabrica`, feed #81), mais concreta para quem contrata; o p95 foi para o texto. "Por onde começar", LinkedIn e e-mail intocados (Q13).

### D-R3-07 — Legendas fiéis ao áudio (orquestrador, 2026-12-10)

As legendas do pitch e do filme do Projeto Final citam em fala o primeiro nome do dono da loja piloto ("meu primeiro cliente"). Ficam fiéis ao áudio: a peça já foi publicada pelo Pedro no LinkedIn, a Marcant é nome público no site e é só o primeiro nome. Revisão do Pedro pedida no PR.

### D-R3-08 — E2E da stack conta pelos dados (orquestrador, 2026-12-10)

`e2e/pedro/pedro.e2e.ts` ("stack: 18 itens (D-R11)") reprovou no CI do PR #58 porque a S2b levou a stack a 20 itens (Q21). Regra equivalente nova: um cartão por item de `content/pedro/stack.pt.json`, com piso de 10; a faixa 10–20 continua no esquema e em `test/pedro/rodada3-stack.test.ts`. Nenhuma expectativa ficou mais fraca: o número saiu de uma constante para a fonte.

## Rodada 3, sessão S2a: CV (2026-12-10)

Relato completo: `docs/pedro/rodada-3/sessoes/S2a.md`. Testes: `test/pedro/rodada3-cv.test.ts` e `e2e/pedro/r3-cv.e2e.ts`.

### D-R3-S2a-01 — Experiência em 3 cargos, a Ailow a partir da Copel (Q11)

- **Três cargos, 11 itens** (o total da R2 ficou; o teste "11 itens" não mudou): Fundador, Ailow (5: SGI, dinheiro e estoque, Pulse, firmware, Cloud); Automação e IA aplicada, Copel e Ailow (3: Agente SGI, primeiro PCP no n8n, agentes da rotina e a LINA); Sócio-gestor, Copel (3: compra, layout/mudança/elétrica, processos e quadro NR). A gestão deixou de ser rodapé: é um cargo com 3 itens e números (VPL, 110,41 m → 34,18 m, 2,46 Ω).
- **Contexto por cargo** (texto do H3 que não é item): o do fundador diz que a Ailow nasceu de uma necessidade da Copel (fala do Pedro de 10/12, 03:00) e liga a compra, a planta única e o n8n à fundação de 29/10/2025. "Problema tirado do papel" e "take a SaaS off paper" saíram (teste no conteúdo e no dist-pedro). O Cloud case ainda diz "Tirar um produto do papel" no capítulo Problema: está fora do escopo da S2a (cases), não é a frase do CV; fica para a S9 olhar.
- **Provas por item:** `([case](/cases/x) · ev:id · ev:id)`; a página resolve cada id pela `prova` da evidência (link "Diário #NNN"), sem repetir o mesmo link. Id inexistente derruba o build. Referência por evidência (e não pelo número do diário) para sobreviver a uma renumeração da S5 (D-R3-04).
- Ordem de exibição (Q10): resumo → experiência → competências → formação (`ORDEM_CV`). O Markdown mantém a ordem antiga das seções (os testes da R2 leem por posição); só a página muda.

### D-R3-S2a-02 — Números do topo e capacitações (Q10, Q20)

- `content/pedro/cv/destaques.json`: 6 números, cada um com a evidência cuja métrica contém o número (teste com canário). `content/pedro/cv/capacitacoes.json`: 5 cursos fora do LinkedIn — IA Generativa 4.0 (Geração Tech/IEL-CE, matriculado; guiou a rodada 80,4% → 98,1%, feed #91), Fundamentos de n8n e de Engenharia de Prompts (NoCode StartUp, feed #2 e #4), formações da Promovaweb e EDIT IA PRO (acesso de aluno, segundo `harness/metodologias`). Fora: a talk do Boris Cherny (vídeo público do YouTube, não é curso).
- `certificados.json` continua com 10 itens; ganhou `uso` (uma frase, só quando o diário diz) e `prova` (feed). Onde o diário só registra o tema (custos, times comerciais), o texto diz "Tema:".
- MBA FGV: concluído, fev/2024–abr/2025 (nada de "em andamento").

### D-R3-S2a-03 — Foto nova (Q12)

- Quadro do programa Experiências Inspiradoras, da UFC (acervo `V003`, `sd_V003_entrevista-tv_experiencias-inspiradoras-ufc-…_HD_1930s.mp4`, t = 1737,5 s ≈ 28:57,5), extraído com ffmpeg numa pasta temporária, recortado 560 x 560 a partir de (465, 8) e reduzido: `public-pedro/pedro-foto/pedro-cv-480.webp` (480 x 480, 22 KB) e `pedro-cv-240.jpg` (240 x 240, 12 KB, só no papel). Câmera profissional, luz natural, olhar para a câmera; sem rosto de terceiros (a entrevistadora ficou fora do recorte), sem tela nem marca legível (ao fundo, um borrão amarelo/azul ilegível).
- Ressalva: o catálogo da bancada pede "checar autorização de uso (TV/UFC)" antes de postar; a entrevista da UFC já é registro público no site e o Pedro pediu as entrevistas na mídia (Q31). A foto antiga (`pedro-480.webp`) fica para a home e o cartão do apex.
- **No PDF a foto entra** (pedido do Pedro), pequena no cabeçalho, por `<picture><source media="print">` com JPEG: o Chromium embute o JPEG como está (o WebP virava bitmap de ~400 KB e o PDF ia a 473 KB). Contraponto: a R1 (P04) tirou a foto do PDF por ATS; o texto continua em coluna única e extraível (teste do extrator verde).

### D-R3-S2a-04 — PDF (Q09)

- Fontes do carimbo do PDF ganharam `certificados.json`, `cv/capacitacoes.json` e `cv/destaques.json` (`scripts/pedro-cv-fontes.mjs`); o gerador espera o JPEG do papel carregar antes de imprimir.
- Papel a 9,5 pt; nas variantes, os números do topo e as frases de uso de cursos e certificados ficam só na tela. Resultado: base PT 3 páginas (99,7 KB), EN 3 (99,0 KB), variantes 2 páginas (71 a 82 KB).

### D-R3-S2a-05 — Testes antigos alterados (regra equivalente nova)

- `test/pedro/rodada2-paginas-a.test.ts` ("cabeçalho com foto…"): o `src` esperado passou de `pedro-480.webp` para `pedro-cv-480.webp` (Q12); `width`/`height` 480 continuam exigidos. ("as 4 seções H2 do CV, na ordem"): a ordem passou a Resumo, Experiência, Competências e o título final a "Formação, capacitações e idiomas" / "Education, training and languages" (Q10, Q20). Continuam 4 H2, 10 certificados, 11 itens e os demais.
- `e2e/pedro/pedro.e2e.ts` ("cv: coluna única…"): mesma troca de ordem e de título; o nome do teste deixou de dizer "foto só na tela". 1 imagem, sem tabela e o recorte das variantes continuam.
- `e2e/pedro/rodada2-paginas-a.e2e.ts` ("CV: impressão sem foto e sem tabela" → "com a foto e sem tabela"): a foto passou a ser exigida no papel (D-R3-S2a-03); a ausência de tabela continua.
- Regras novas que cobrem o que mudou: `test/pedro/rodada3-cv.test.ts` (provas que resolvem, origem na Copel, frase largada, contagens PT/EN, números da fonte, ordem, foto e JPEG nos 6 PDFs, com canários) e `e2e/pedro/r3-cv.e2e.ts` (dist-pedro sem a frase, links de prova 200 com âncora, contagens PT=EN, foto na tela e no papel, 0 rolagem a 360 px nas 10 rotas e 2 temas).

## Rodada 3, sessão S7: mídia (2026-12-10)

Relato completo: `docs/pedro/rodada-3/sessoes/S7.md`. Testes: `test/pedro/r3-midia.test.ts` e `e2e/pedro/r3-midia.e2e.ts`.

### D-R3-S7-01 — Todas as peças, cada uma uma vez (Q30, Q38, C02)

- A `/midia` (PT e EN) mostra as 8 peças longas do manifesto (ADR 011) e **os 12 curtos** de `public/midia` (o prompt dizia 11; a própria lista dele soma 12: 4 reels, pitch, Fixado 00, E6, Chão #1 e #2, teasers P1, P2 e P3). FDS Ubajara e Tiozão nunca estiveram em `public/midia` nem no manifesto.
- `src-pedro/lib/midia-pagina.ts` (`montarMidia`) junta conteúdo, manifesto e `site.json` dos curtos e **derruba o build** se uma peça do manifesto ou uma pasta de `public/midia` ficar fora da página, aparecer duas vezes ou se o conteúdo citar peça inexistente. Canários no Vitest; o conjunto renderizado é conferido no E2E contra o manifesto + as pastas.
- Cada peça aparece **uma vez**. Os teasers P1 e P2, que ficavam dentro do registro da UFC, foram para a "Série Entrevistas" junto com o P3 e os episódios completos (são teasers dos episódios, não da TV); a escada da Na TV ganhou um link "Trechos editados das entrevistas, em episódios: Série Entrevistas". Motivo: repetir 3 vídeos custaria ~68 KB de pôster e o visitante veria o mesmo vídeo duas vezes.

### D-R3-S7-02 — Esquema da mídia (`esquemas.ts`, só o bloco `esquemaMidia`)

- O conteúdo ganhou `categorias` (id, nome, `curto` opcional para o sumário, resumo de 1 linha), `longas` (as 8 peças com título PT/EN, categoria e `selo_ia`), `registros[].completa` (Q31) e `registros[].fotos` (Q32). Fatos continuam no conteúdo (ADR 006); o restante (duração, data, formato, legendas) vem do manifesto e do `site.json`. Nenhuma outra parte de `esquemas.ts` foi tocada.
- A chave da peça longa é `peca`, não `slug`: a integração (`integracao-midia-pedro.mjs`) copia de `public/midia/` todo `slug:` citado, e a peça longa não mora lá.
- `selo_ia` das longas: copiado do `site.json` de cada pacote da bancada (só o filme do Projeto Final é `true`). **Alerta para o Pedro:** P1–P3 (e os teasers) estão `selo_ia: false` na bancada, mas o HANDOFF da série diz que usam trechos com clone HeyGen e voz ElevenLabs (o selo "clone IA" vai gravado no próprio vídeo). A página segue a bancada; se o Pedro quiser o selo também na página, basta trocar para `true` no `site.json`/conteúdo.

### D-R3-S7-03 — Legendas e selo

- PT é `kind="captions"` (a fala é em português) e vem ligada; a EN (só a A03 tem) é `kind="subtitles"` e vem ligada na página EN. Cada vídeo tem exatamente uma `captions`, o que mantém válido o teste antigo do build (`track kind="captions"` = número de vídeos). Rótulo visível por peça: "legendas em português" / "Portuguese captions" (A03: "legendas em português e inglês" / "English and Portuguese captions").
- `<video>` não tem `loading="lazy"` (o atributo só existe em `img`/`iframe`): o pôster é pedido no carregamento; `preload="none"` garante que o `.mp4` não. As fotos da palestra usam `loading="lazy"`.

### D-R3-S7-04 — Orçamento de peso da `/midia`

- 270 → **450 KiB** (PT e EN), medido 421 KiB depois da mudança (antes 254,4). Detalhe e justificativa na nota de `scripts/orcamentos-peso-pedro.json`. Os pôsteres dos curtos chegam prontos da bancada (ADR 008) e não foram recomprimidos.

### D-R3-S7-05 — Teste antigo alterado: `test/pedro/midia-pedro.test.ts`

- "lê do conteúdo os 10 vídeos…" virou "os 12 vídeos…": a lista esperada ganhou `pitch-ailow-cloud` e `teaser-p3-da-dor-ao-sistema` (importados na S1 e agora na página por pedido do Pedro, Q30/C02). A regra equivalente e mais forte ("conteúdo cita = todas as pastas de `public/midia`") está em `test/pedro/r3-midia.test.ts`. Pôsteres e canário intocados.

### D-R3-S7-06 — Teste antigo alterado: `e2e/pedro/rodada2-paginas-b.e2e.ts` (`/midia` e `/en/midia`)

- O teste descrevia a página antiga: pôster e vídeo só em `/midia/…`, 2 registros com pôster parado (`img[src^='/entrevistas/']`) e 8 vídeos em "Mais vídeos". Regra equivalente: pôster e `source` em `/midia/` ou `/midia-longa/` (ADR 011), HEAD 200 no pôster, na legenda e no mp4 curto (o mp4 longo entra na imagem pelo Dockerfile, não no dist), os 3 registros de TV com o vídeo da entrevista completa e os 12 curtos na página. Continuam iguais: 4 registros, 0 iframe, 0 terceiros e 0 `.mp4` antes do toque, `preload="none"`, `controls`, `playsinline`, 1 `captions` por vídeo e o texto "Na TV"/"On TV".

### D-R3-S7-07 — Fotos da palestra (Q32)

- 4 quadros de `D:/frames-sindigrafica-2026-08-02/` (só leitura), recortados em 4:5 (1080x1350 a partir do quadro 1080x1920), reduzidos a 480x600, WebP q78, 10,6 a 12,1 KB cada, em `public-pedro/fotos/sindigrafica/`. Origem, recorte e alt por foto no S7.md. Nenhum rosto de terceiro identificável (plateia só de costas), nenhum slide com dado (só títulos), nenhuma marca de terceiro legível: nada a borrar. Quadros com plateia de frente (IMG_2323 do meio, IMG_2331) e o slide com tela de navegador (IMG_2425) ficaram de fora.
- Tetos por teste (`r3-midia.test.ts`, com canário): 3 a 6 fotos, WebP real, ≤ 80 KB, dimensões do arquivo = declaradas, alt ≥ 30 caracteres, nenhum arquivo órfão na pasta.

### D-R3-S7-08 — Sumário no celular

- Sumário em 2 colunas, nome curto ("Na TV", "Palestra"), título "Sumário" só para leitor de tela (nomeia o `<nav>`), intervalos de 24 px na página no celular e introdução de 1 linha: o primeiro vídeo começa em ~710 px em 390 x 844 (antes da compactação, 821). O E2E exige < 724 px (pelo menos 120 px do vídeo na 1ª tela).

## Rodada 3, sessão S8: stack e diário completos (2026-12-10)

### D-R3-S8-01 — Teto da stack: de 20 para 40 itens (decisão do orquestrador)

- Motivo: o Pedro pediu "inclua tudo" o que já construiu (Q21); com 20 itens só cabia agrupar tecnologias. O esquema (`esquemaStack`) passou a `.max(40)` e o teste `conteudo.test.ts` a "de 10 a 40". A regra equivalente que protege contra inflar sem prova: `rodada3-stack.test.ts` exige 30 a 40 itens, nome único, toda evidência existente e, se de feed, confirmada e visível no `/diario`, com canário de 41 itens reprovando.
- Stack: 20 para 38 itens, todos com nível, "como uso", problema e prova; PT e EN com o mesmo número e os mesmos números nos textos.

### D-R3-S8-02 — Sétimo grupo "Vídeo e mídia" e área "Apps"

- A bancada de vídeo (Remotion, ffmpeg e yt-dlp, AssemblyAI, HeyGen e Runway, DaVinci Resolve, Metricool) tem 6 itens e não cabia em nenhum dos 6 grupos. `GRUPOS_STACK` ganhou "Vídeo e mídia" / "Video and media"; `AREAS` ganhou "Apps" (Mindpit).
- Testes antigos alterados (contagem fixa de 6 grupos virou o tamanho de `GRUPOS_STACK`): `test/pedro/rodada2-paginas-a.test.ts` e `e2e/pedro/rodada2-paginas-a.e2e.ts` (7). Nenhuma expectativa enfraquecida.
- Nível honesto por item: DaVinci Resolve "estudou" (instalado, controle por script pendente); o resto da bancada "com apoio"; ElevenLabs fora (clone ainda em treino, #99 pendente).

### D-R3-S8-03 — #110 (Outline) fundido no #24

- O #110 nunca foi publicado e duplicava o #24. O conteúdo novo (React 18, Vite 5, Tailwind 3, Framer Motion, PRD com ranking no Supabase, sete commits com três de correção de deploy) foi para o #24, cujo número não muda; o #110 foi removido e as referências (evidência `site-banda-outline`, marco da trajetória PT e EN) apontam para `feed:#24`.
- Contagem: `test/v09-diario.test.ts` e `test/fixtures/v09-feed-main.json` passam de 108 para 110 publicadas (108 - 1 + 3 novas: #116 a #118). Equivalente, não mais fraco: a ordem e a lista continuam comparadas inteiras.
- Outline: nenhum endereço publicado achado (README sem URL, `outline-band.vercel.app` não existe); prova é o repositório público.

### D-R3-S8-04 — Tiozão do Thai e WorkTrace ficam fora

- Nas pastas só há documentos e PRD, nada construído; o Pedro disse no áudio que o site do Tiozão está pendente. Regra do site: nada de feature que não existe. Teste novo (com canário) reprova qualquer menção a Tiozão, Thai ou WorkTrace na stack, nas evidências, na trajetória e no feed.

### D-R3-S8-05 — JAC: duas versões, datas resolvidas

- O repositório tem duas linhas: `main` (10/03/2026, Next.js 15, Sanity, Supabase, Vercel; endereço `jac-planos-saude.vercel.app` com HTTP 200 em 10/12/2026) e `dev` (17/09 a 03/10/2026, 48 commits, v0.37.1, Next.js 16, Mantine, Postgres com Drizzle e RLS, Docker Swarm e Traefik; produção declarada no README respondeu 200). Isso resolve a dúvida da S2b sobre as datas.
- #111 passou a descrever a primeira versão, com prova pública (o endereço); #116 (novo) descreve a segunda, prova privada. Dois marcos na trajetória (10/03 e 03/10/2026). Não afirmo que o que está no ar é exatamente a 0.37.1.

### D-R3-S8-06 — Entradas novas e enriquecidas

- Novas: #116 (JAC em servidor próprio), #117 (bancada de vídeo: ferramentas, conexões e bloqueios, lida em 10/12), #118 (harness: hooks, lições, verificação; contagens conferidas: 15 práticas, 8 checklists, 62 lições, 23 itens ativos).
- Enriquecidas sem mudar o número: #39 (cotacionista), #43 (Mindpit), #50 (portal), #24 (Outline), #111 (JAC v1).
- Portal do cliente: as pastas de testes existem mas estão vazias; o texto diz isso. Netlify "configurada", sem afirmar uso em produção.

## Rodada 3, sessão S4: fluxos do n8n (2026-12-10)

Relato completo: `docs/pedro/rodada-3/sessoes/S4.md`. Testes: `e2e/pedro/r3-fluxo-ajustado.e2e.ts` e `e2e/r3-explorador-ajustado.e2e.ts`.

### D-R3-S4-01 — Ajustar à tela só com CSS (Q15)

- Causa do "fluxo que não cabe": a casca dos 2 sites tem uma classe `.tela` (coluna flex com teto de 60 rem no pedro.ailow) e o quadro do Explorador também se chama `.tela`. O quadro virava coluna flex, o SVG encolhia na altura e o desenho ficava centrado numa caixa da largura nativa (até 8 596 px): as pontas ficavam fora, à esquerda e à direita. `.explorador .tela` passa a declarar `display: block` e `max-inline-size: none`.
- O desenho abre ajustado por CSS: `svg.canvas` **sem** atributo `style` ocupa a largura do quadro, altura pela proporção do `viewBox`, com piso de 12 rem e teto da altura do quadro; o `preserveAspectRatio` padrão (meet) encaixa o fluxo inteiro também quando a altura é que limita. Vale ao carregar, ao trocar de aba (o painel escondido não precisa de cálculo) e ao girar ou redimensionar a tela, e funciona sem JavaScript.
- O zoom grava largura e altura em px no `style` (sai do estado ajustado) e parte da escala que está na tela (`min(clientWidth/W, clientHeight/H)`); "Ajustar à tela" apaga o `style` e volta ao CSS (antes ajustava só pela largura). O piso do zoom caiu de 0,4 para 0,02: com o fluxo ajustado em 0,04, o piso antigo faria o "−" aproximar.
- Traço que não encolhe (`vector-effect: non-scaling-stroke`) em ligações e blocos: a LINA (70 nós) ajustada em 360 px fica em escala ~0,04, e com traço proporcional o desenho sumia (0,07 px); com traço fixo o formato do fluxo se lê inteiro. O fundo de pontos passa para o quadro (CSS, 20 px fixos); o padrão do SVG só aparece com zoom.
- **Alternativas descartadas:** (a) calcular a escala em JS ao carregar e ao trocar de aba: mais código num orçamento com ~50 B de folga (não medido; estimativa), não funcionaria sem JavaScript e mostraria o tamanho nativo até o script rodar; (b) escala mínima para os blocos continuarem tocáveis (ex.: 0,3): contraria o pedido ("o fluxo inteiro visível, sem arrastar"); quem quer tocar num bloco aproxima com "+" ou usa "Ver como lista" (todos os passos, a alternativa acessível que já existia). O axe padrão não liga `target-size`; WCAG 2.5.8 tem a exceção de controle equivalente na mesma página (a lista).
- **Escopo:** o Explorador é o mesmo componente no ailow.com.br (`/explorar/*`); lá também passa a abrir ajustado e com os controles embaixo. Decidido por consistência (o mesmo botão "Ajustar à tela" fazendo a mesma coisa nos 2 sites) e porque a mesma colisão de `.tela` afetava o apex. E2E novo do apex com os 5 fluxos em 360 e 1280.
- **Orçamento de JS:** não subiu. Case do n8n: 2 016 de 2 048 B gzip, medido com a função do `scripts/peso.mjs` (antes 1,95 KiB no `npm run peso`, ~2 000 B; o acréscimo vem do `load` abaixo e do zoom relativo). Explorador do apex: 1 495 B de 10 KiB.

### D-R3-S4-02 — Seletor colado ao quadro (Q16)

- Seletor e quadro numa moldura só (`.lab-quadro`, como a janela do editor): as abas no alto e o desenho logo abaixo, a 8 px (o E2E exige 0 a 24 px). Os controles do Explorador (−, +, Ajustar à tela, Ver rodando) foram para baixo do desenho, como no editor do n8n; em cima dele fica só o que escolhe o fluxo. O título, o estado e o texto do fluxo aberto ficam embaixo do desenho.
- O título continua **primeiro no código** (abre a `section`, bom para leitor de tela e para o E2E antigo que pega o primeiro `h3` do painel) e vai para baixo só na tela, por `order: 1`. O bloco de texto não tem nada focável: a ordem do Tab não muda.
- Abas: no celular, uma por linha, com o estado ao lado do título quando cabe (5 abas em 358 px de altura em 390 px; em 2 colunas eram ~520 px, pelo screenshot, e o desenho caía fora da 1ª tela); do tablet em diante, as 5 numa linha. Uma faixa com rolagem lateral foi descartada: o E2E antigo do case proíbe elemento fora da largura fora do canvas, e no celular a aba escondida à direita some da vista. "45 nós" com espaço inseparável, para a contagem não quebrar.
- Entrar pelo endereço de um fluxo (`#fluxo-…`) rolava até o painel (rolagem nativa da âncora, depois do script) e escondia as abas; o script agora também trata o hash no `load` e rola até a moldura, e o clique num link de capítulo também. Canário: sem o `load`, o E2E novo reprova nos 4 casos.

## Rodada 3, sessão S6: animações da trajetória (2026-12-10)

Relato completo: `docs/pedro/rodada-3/sessoes/S6.md`. Testes: `e2e/pedro/r3-s6-trajetoria-animada.e2e.ts` e `test/pedro/r3-s6-numeros-marco.test.ts`. Só apresentação: texto e fatos dos marcos intocados.

### D-R3-S6-01 — Fim do "zero JS" e do "texto nunca muda de opacidade" na /trajetoria (revê D-R40)

- O Pedro pediu marcos que entram com transição (Q26). Os cartões de fora da tela agora começam com `opacity: 0` e `translateY(2rem)` e entram ao aparecer. Isso revê a D-R40 em dois pontos: a página ganha um script inline próprio (~0,5 KB cru) e o texto do cartão muda de opacidade durante a entrada.
- O que se mantém: sem JS, nada fica escondido. A classe `.anima`, da qual dependem os estados escondidos, só é posta pelo script. Com `prefers-reduced-motion: reduce`, o script não roda e todo o CSS de movimento fica dentro de `no-preference`. Na impressão, os estados escondidos ficam dentro de `@media screen`.
- Teste antigo `rodada2-paginas-b.e2e.ts` ("sem JavaScript próprio e o movimento some…"): **não foi alterado** e continua verde. Ele só conta `script[src]` (continua 0, porque o script é inline e entra na CSP por hash via `scripts/csp.mjs`) e exige `animation-name: none` com reduced-motion (continua valendo). O nome do teste ("sem JavaScript próprio") ficou impreciso; a regra nova está no E2E da S6.

### D-R3-S6-02 — Entrada por IntersectionObserver, não por `animation-timeline: view()`

- Alternativas: (a) cartão com opacity ligada à rolagem (`view()`, só CSS); (b) IntersectionObserver que marca `.visto` e dispara uma transição de 700 ms (escolhida).
- Motivo: em (a), o cartão parado na borda de baixo da tela fica semitransparente enquanto ninguém rola. O axe (E2E nos 2 temas e no Lighthouse) mede o contraste do texto misturado com a opacidade e reprovaria. Além disso, o estado final depende de quanto se rolou. Em (b), o estado é binário: escondido fora da tela (o axe ignora `opacity: 0`) ou totalmente visível.
- Os cartões que já estão na tela no carregamento recebem `.visto` antes de `.anima` existir, então nada pisca e a 1ª dobra não perde LCP. Foco por teclado num marco ainda não visto mostra o marco na hora (`:focus-within`, transição 0 s).
- `view()` continua onde não há texto: o marcador (desde a rodada 2) e a linha cheia (D-R3-S6-03). No navegador sem suporte a `view()` (Firefox hoje), fica o trilho estático e a entrada por IntersectionObserver.

### D-R3-S6-03 — Linha que se desenha com a rolagem

- `::after` da lista, por cima do trilho e atrás dos cartões (`isolation: isolate`, `z-index: -1`). Anima só `transform: scaleY` com `view-timeline-name: --linha-marcos`. O intervalo é `cover 30vh` a `cover calc(100% - 70vh)`, de modo que a ponta da linha acompanha 70% da altura da janela e chega ao fim quando o último marco chega lá. O E2E exige escala < 0,9 no topo e > 0,99 no fim da página.
- Só propriedades longas (`animation-name`, `animation-timeline`, `animation-range-start/end`): o teste do build contra o atalho com timeline continua valendo.
- Cor: amarelo (`--acento`) no tema escuro. No claro, `--texto` (tinta), porque amarelo sobre estúdio dá 1,4:1 e a linha não apareceria.

### D-R3-S6-04 — Destaque do marco mais recente

- O marco mais recente é calculado (maior `data`; as datas são ISO parciais e a ordem de texto é a de data), não fixado em 09/12. Recebe o selo "Mais recente" / "Latest" (rótulo de interface em `rotulos.ts`, não é fato novo), a borda na cor da linha cheia, um marcador maior e um halo fixo.
- Ao entrar, o halo pulsa 2 ciclos de 1,6 s (< 5 s, WCAG 2.2.2) e volta ao estado parado sem salto.

### D-R3-S6-05 — Realce dos números com prova, sem contador

- As quantidades soltas ("27", "111", "20", "48") ganham `<span class="marco-num">`: cor de dado (par `--dado`/`--superficie` já aprovado) e peso 600 (fonte já pré-carregada). Quando o cartão entra, o número sobe no lugar (só transform).
- A regra está em `src-pedro/lib/numeros-marco.ts`, com teste e canário. Datas, versões, normas, anos e "26 a 29" ficam de fora, e juntar os trechos devolve o texto original.
- Contador (0 → 27) descartado: troca o texto do DOM (o leitor de tela lê números intermediários, e sem JS o valor ficaria errado ou exigiria duplicar o texto). O realce mostra o número certo desde o primeiro quadro.

## Rodada 3, sessão S5: diário (2026-12-10)

Relato completo: `docs/pedro/rodada-3/sessoes/S5.md`. Testes: `test/pedro/r3-diario.test.ts` e `e2e/pedro/r3-diario.e2e.ts`.

### D-R3-S5-01 — Não renumerar o diário (Q29, D-R3-04)

- **Incoerência medida:** no disco, os números 1 a 118 têm 2 lacunas sem arquivo (#087, nunca publicado; #110, fundido no #24 pela S8) e 6 entradas que não aparecem por estarem `pendente` (#038, #083, #084, #098, #099, #106). A data nunca decresce com o número (`validarFeed` barra). O que pesava na leitura não era a ordem dos números, e sim 110 entradas de 14 frentes numa lista só, sem resumo nem atalho.
- **Decisão (orquestrador, autonomia delegada):** não renumerar. O número publicado é o link permanente (`/diario#pr-NNN`) do CV, da stack, dos cases e das evidências (ADR 002). A organização por tema e por mês (D-R3-S5-02) resolve o pedido sem quebrar link. Conferido: os PDFs do CV não trazem o número (o CSS de impressão tira os links de prova; nenhuma URI do diário nos 6 PDFs).
- **Alternativa descartada: renumerar + redirecionamentos.** Exigiria revisar o ADR 002, gerar um mapa antigo → novo e reescrever todas as citações. O mapa não salva os links já distribuídos: o fragmento `#pr-NNN` nunca chega ao servidor, então o nginx não consegue redirecioná-lo; só um script na página poderia remapear, e um número antigo reaproveitado por outra entrada mandaria o leitor, em silêncio, a outra entrega (pior que um 404).

### D-R3-S5-02 — Temas do diário (Q24)

- Tema = a frente (escopo) do título de cada entrada, agrupada nas áreas das evidências (`AREAS`): SGI (`sgi`), IoT e Pulse (`iot`, `pulse`), Ailow Cloud (`cloud`), Agentes e automação (`n8n`, `ia`), Gestão e negócio (`negocio`, `brand`), Mídia e palestras (`talk`, `video`), Formação (`learn`), Sites e apps (`side`) e Engenharia e este site (`infra`, `harness`, `site`). Fonte única: `src-pedro/lib/diario.ts` (`TEMAS_DIARIO`).
- Sites e Apps (2 áreas) viraram um tema: são 6 entradas; 2 botões não ajudam o filtro. A engenharia não tem área de evidência e ganhou um tema próprio.
- Frente nova sem tema derruba o build (`temaDoTitulo` lança erro); o teste confere que cada frente de `ESCOPOS` cai em exatamente um tema.

### D-R3-S5-03 — Frente nova `site` no feed

- As entregas do próprio site pessoal não cabiam nas frentes existentes (`infra` é o CI do apex, #088; `side` são sites de terceiros). `ESCOPOS` ganhou `site` (ADR 002, revisão de 2026-12-10). Toda entrada `site` é `visibilidade: [pedro]`, `canonical: pedro` como as vizinhas #117 e #118: o feed, as labels e as contagens do ailow.com.br não mudam, e nenhum link do apex leva ao subdomínio (regra 6).

### D-R3-S5-04 — Entradas novas #119 a #127 (Q17, Q23, Q25, Q28)

- Conferidas antes as #108 a #118 (S2b e S8): cobrem o Cloud na loja piloto e o leitor de QR, a JAC, os inventários do SGI e do Pulse, a interface pública do Pulse, o front do Cloud/Pulse, a bancada e o harness. Faltavam as entregas do próprio site. Uma entrada por entrega: #119 app instalável (PWA, Voltar, fundo), #120 monograma PF e idioma ao lado do tema, #121 A03 na home (com a frase e a formação), #122 mídia longa no próprio site (ADR 011), #123 página de mídia com 20 vídeos e fotos do Sindigráfica, #124 CV reestruturado, #125 stack com 38 itens (as #117/#118 tratam da bancada e do harness, não da página da stack), #126 fluxos do n8n ajustados à tela, #127 o próprio diário reorganizado.
- **Fora:** a animação da trajetória (S6, em andamento; o orquestrador acrescenta a #128). A modernização dos cases técnicos (S2b) não ganhou entrada própria: os fatos novos dos cases já estão nas #108 a #115.
- **Prova:** pública, o PR #58 (o PR da rodada 3, aberto, repositório público). Cada número citado no texto foi conferido no relato da sessão ou no código desta branch (ex.: "Range 206": `scripts/smoke-imagem.mjs` exige 206 + `Content-Range`, e o job `imagem` do CI do PR #58 passou no commit `ad22e75`, visto com `gh pr checks 58`). Nada diz "no ar" nem "em produção": o deploy ainda não aconteceu (teste).
- **`estado: open`**: o PR #58 está aberto. A página do diário não mostra o estado; o teste aceita `open` ou `merged`, para o fechamento poder trocar no merge sem mexer no teste.
- **Teste antigo alterado (regra equivalente):** `test/v09-diario.test.ts` (`toHaveLength(110)` → `119`) e `test/fixtures/v09-feed-main.json` (+119 a 127), como a própria descrição do fixture prescreve. A lista continua comparada inteira e na ordem; o total de arquivos do `v11-correcoes-feed.test.ts` segue derivado do fixture.

### D-R3-S5-05 — Provas das páginas EN vão ao diário EN

- `ancoraDiario` e `provaDe` ganharam o idioma (padrão `pt`, os testes antigos seguem iguais); `LinkProva` passa o da página. O mesmo erro existia na prova "dado da trajetória" (`/trajetoria` nas páginas EN), corrigido junto (`/en/trajetoria`).
- Teste novo e geral: nenhum `<a>` de uma página EN leva a uma rota HTML PT (nem o contrário), fora o seletor de idioma. Antes da correção, 379 links reprovavam (canário real, revertido).

### D-R3-S5-06 — Página do diário

- Ordem: resumo executivo (texto curto + 4 números, todos contados do feed no build: entregas, temas, período, entradas do mês mais recente; cada número é link para o sumário ou a seção) → sumário (por tema e por mês, com contagem) → filtros → seções por mês (h2) com as entradas (h3), cada uma com tema, data e **a prova** → índice por tema (todas as entradas, link para a âncora). A página antes não mostrava a prova, embora a descrição dissesse; o texto da prova privada vai como está no repositório (já público e passado no linter).
- Filtros: tema por botões com `aria-pressed` (um só ativo), período por `<select>` (ano inteiro ou mês), `role="status"`/`aria-live="polite"` com "Mostrando N de T entradas". Sem JS o bloco nasce `hidden` e tudo fica visível. Âncora para uma entrada escondida pelo filtro (sumário, índice, link de outra página) limpa os filtros e rola até ela.
- EN: rótulos em inglês; o texto das entradas e das provas continua em português com `lang="pt-BR"` (D-R41), e os rótulos em inglês dentro dele levam `lang="en"`.
- **Peso:** `/diario` 30,10 → 43,54 KiB e `/en/diario` 30,21 → 43,81 (orçamento de 60 intocado); JS 0,76 → 1,23 de 2 KiB.

## Rodada 3, sessão S9: QA final e revisão de contratante (2026-12-10)

Relato completo: `docs/pedro/rodada-3/sessoes/S9.md`. Critério de cada decisão (o Pedro estava ausente): "vende o Pedro com fato com prova". Testes: `test/pedro/r3-s9.test.ts`, `e2e/pedro/r3-s9-menu.e2e.ts`, `e2e/r3-s9-explorador-escala.e2e.ts`.

### D-R3-S9-01 — Entrada #128 e entradas da rodada como `merged`

- A #128 registra as animações da trajetória (S6), no padrão das #119 a #127: frente `site`, `[pedro]`, `canonical: pedro`, `2026-12`, prova pública no PR #58, sem "no ar" nem "implantado". Os números citados (27 máquinas, 48 commits, 90% e 99% da escala, Lighthouse 1,00) vêm do S6.md e dos marcos.
- As #119 a #128 passam a `estado: merged` antes do merge (pedido do orquestrador: o PR #58 é mergeado no fechamento; a página não mostra o estado).
- **Testes antigos alterados (regra equivalente):** `test/v09-diario.test.ts` (120) e o fixture V09 (+128), como o próprio fixture prescreve; `test/pedro/r3-diario.test.ts` ("sem lacuna depois do #118" passa a esperar `[...NOVAS, 128]`: a lista continua inteira e sem lacuna). As regras da #128 estão no `r3-s9.test.ts`.

### D-R3-S9-02 — Menu do topo sem palavra quebrada (L-0015)

- Causa: `grid-template-columns: repeat(6, minmax(0, 1fr))` dava 54 px por coluna em 360 px; "TRAJETÓRIA" mede 55. Correção: `minmax(max-content, 1fr)` e `white-space: nowrap` no rótulo da faixa. Os 6 rótulos somam ~290 px em 320 px, sem rolagem interna.
- Alternativas descartadas: diminuir a fonte (o rótulo de 12 px já é o menor legível do sistema) e abreviar "Trajetória" (rótulo de interface igual ao título da página).

### D-R3-S9-03 — Foto da home: não trocar

- Pelo screenshot (360 e 1440, 2 temas): a home não tem retrato nem avatar desde a S3. O único rosto na 1ª dobra é o pôster da A03 (quadro do próprio vídeo, que fica). O quadro da TV Verdes Mares (`pedro-480.webp`) não aparece em nenhuma página do pedro.ailow (só no cartão do apex e no OG do apex). Nada a trocar; o arquivo `public-pedro/pedro-foto/pedro-480.webp` ficou sem uso no subdomínio e foi mantido (remover não muda o que o visitante vê).

### D-R3-S9-04 — Selo de IA pela evidência da bancada

- **P1, P2 e P3: selo ligado.** O `site.json` dos pacotes diz `false`, mas o pacote de publicação da série (`serie-entrevistas/final/publicar/PUBLICAR.md`: "VO ElevenLabs em todos; clone HeyGen no P1 e P3") e o `ROTEIRO-MASTER.md` (VO0 a VO6 gerados no ElevenLabs, clipes H1/H2 no HeyGen) confirmam voz gerada nos 3. Na página vale o fato, não o campo.
- **Teasers P1 a P3: sem selo.** A transcrição de cada teaser (`scratch/teaser/P?_qa_whisper.txt`) só tem fala real da entrevista, da professora e da repórter; nenhum texto de VO, e o clone só aparece sobre os VOs.
- **A03: sem selo.** `site-apresentacao-a03/HANDOFF.md` §1: "Sem clone, sem voz sintética, sem HeyGen e sem ElevenLabs"; a narração são áudios do próprio Pedro; a dublagem EN (ElevenLabs) ficou bloqueada no pagamento e não foi usada (o site tem só a legenda EN).
- **Testes antigos alterados (regra equivalente):** `test/pedro/r3-midia.test.ts` (longas com selo = Projeto Final + P1 a P3) e `e2e/pedro/r3-midia.e2e.ts` (13 selos, P1 a P3 com selo, A03 e teaser sem). Os curtos continuam presos ao `site.json` do pacote.
- **Para o Pedro:** corrigir o `selo_ia` dos 3 `site.json` na bancada, para a próxima importação não divergir.

### D-R3-S9-05 — Consistência

- **"TV Cidade Record"** em todo lugar (nome da peça, do selo no vídeo e do registro na mídia; a bancada confirma "TV Cidade, emissora da Record em Fortaleza"): CV PT/EN, certificados, evidência `midia-tv-record` (o id não muda), feed #14 (o número não muda; só o texto) e, para o feed compartilhado não divergir, `/na-tv` e `/educacao` do ailow.com.br.
- **Case do Cloud:** o Problema abre pela loja: "cada venda passava por três ferramentas: o talão, a maquininha e o sistema no computador", fato da peça aprovada pelo Pedro em 17/11/2026 ("Ailow Cloud: do talão a 5 toques", legenda na `/midia`). "varejo de moda íntima" vira "comércio de moda íntima" / "intimate apparel shop" (pedido do Pedro: nunca "varejo").
- **MBA:** a evidência `formacao-fgv-mba` mostrava em público "a trajetória do site e a SPEC citam 2023 (divergência a resolver pelo Pedro)". A trajetória do pedro.ailow já diz abr/2025; a métrica passa a "concluído: fev/2024 a abr/2025, conforme o LinkedIn". **Não mexi** no marco "MBA, 2023" da `/trajetoria` do ailow.com.br: ele vem do áudio de 19/11/2026 (marca 04:03) e pode ser o ano da decisão (a série cita o telefonema de dez/2023); fica para o Pedro.
- **Inglês:** Copel sempre "printing and textile manufacturer" (o case do SGI dizia "graphic"); "decided on the acquisition"; "has been running at a pilot store since".
- Números conferidos entre home, CV, stack, cases, trajetória e diário: SGI (2.630.1, 99 funções, 600+ migrações, 12 módulos v2), Agente SGI (107 perguntas, 80,4% → 98,1%, 46% → 100%), Pulse (27 máquinas em 01/12/2026, p95 400–480 → 155–222 ms), Cloud (v1.0.0 em 13/11/2026, v1.9.0 a v1.13.0 em nove dias, 09/12/2026), fundação da Ailow (29/10/2025), MBA (abr/2025), 10 certificados. Nenhuma divergência além das corrigidas.

### D-R3-S9-06 — Explorador: teto de escala 1:1

- Medido: o Transcritor (888 px nativos) ficava 1,40x em 1280 px e 1,58x em 1440 no apex, com rótulos maiores que o texto da página; no case do pedro, ~1,02x. Com o teto, ele fica em 1:1 e centrado; os fluxos grandes não mudam (continuam encolhendo para caber).
- Como: o svg ajustado precisa ficar sem `style` (é o seletor do estado ajustado), então a largura nativa vai numa variável (`--canvas-largura`) no `style` do quadro (`.tela`) e o CSS usa `max-inline-size: var(--canvas-largura)`. A CSP dos 2 sites já aceita `style` inline (`style-src 'unsafe-inline'`). Alternativa descartada: `attr(width px)` no CSS (suporte só no Chromium recente).

### D-R3-S9-07 — Lighthouse CI

- `lighthouserc.pedro.cjs` passa de 4 para 6 rotas (+ `/trajetoria/`, com script inline das animações, e `/diario/`, a maior página de texto e com filtros). Custo: 6 execuções a mais no job `lighthouse` (~1,5 min).

### D-R3-S9-08 — Correções da S9 não ganham entrada no diário

- O diário registra entregas; as correções desta sessão (menu, teto de escala, selo, nomes) são acabamento das entregas já registradas (#120, #126, #123, #124) e ficam no CHANGELOG da 1.22.0.

### D-R3-S9-09 — Teste instável do laboratório do n8n

- `e2e/pedro/case-fluxo.e2e.ts` lia as abas visíveis uma vez logo depois do clique, mas a troca acontece no `hashchange`: reprovou 2 vezes em 6 rodadas **sem** a mudança da S9 (medido revertendo o CSS), então é anterior a ela. O teste passa a usar `expect.poll` com a mesma expectativa. `r3-fluxo-ajustado.e2e.ts` ("entrar pelo endereço", 360 px) também reprovou 1 vez em ~10 rodadas isoladas; não alterado, relatado no S9.md.

### D-R3-S9-10 — Versão 1.22.0

- A última publicada é a 1.21.1 (`origin/main`, PR #57); a rodada 3 é minor (funcionalidade nova, nada quebra): **1.22.0**, com a seção do CHANGELOG por item visível e o `version` do `package.json` e do lock (o padrão das versões anteriores). Sem tag (o workflow Publicar faz no fechamento).
