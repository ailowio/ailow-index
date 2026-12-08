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
CTAs: CV, LinkedIn (`https://www.linkedin.com/in/pedro-fernand/`, já público em `src/data/apresentacao.ts`) e e-mail. O e-mail **não** está publicado (sem MX em 2026-11-20, `src/config/contato.ts`): o CTA de e-mail vira `{{PREENCHER: e-mail de contato confirmado}}` (selo), com WhatsApp (já autorizado) como alternativa. Idade, cidade de nascimento e foto pessoal **não** entram no CV (padrão de CV internacional; reduz dado pessoal). Inglês: "intermediário-avançado" / "upper-intermediate".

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
