# Changelog

Formato [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versionamento [SemVer](https://semver.org/lang/pt-BR/). Tags publicadas: `v1.0.0` e `v1.1.0` (2026-11-18); `v1.1.1` (2026-11-19).

## [Unreleased]

## [1.24.3] - 2026-12-16

### Alterado
- Nível de inglês declarado passa de "intermediário-avançado" / "upper-intermediate" para "avançado" / "advanced" (decisão do Pedro em 16/12/2026): CV PT e EN, evidência (`formacao-ingles-avancado`), `/para/fde`, `/para/iiot` e PDFs do CV regenerados. O requisito da vaga de IIoT passa a citar a vaga ("intermediário a avançado").

### Testes
- `rodada2-conteudo` trava o texto novo e reprova a grafia antiga (expectativa alterada por decisão do Pedro).

## [1.24.2] - 2026-12-16

### Corrigido
- **Trajetória:** a v1.24.1 tirou a faixa cega, mas o marco que a troca de fonte trazia para dentro da tela ainda aparecia esmaecendo (o CI do `main` reprovou o mesmo teste da 1ª dobra). O script agora espera as fontes (`document.fonts.ready`) antes de decidir o que está na tela: o que está na tela quando a página fica pronta aparece sem piscar. Sem a API de fontes, ou com elas já carregadas, decide na hora como antes.

### Testes
- `e2e/pedro/r3-s6-trajetoria-animada.e2e.ts`: o deslocamento acontece no instante em que a fonte é liberada (espaçador que encolhe junto com a resposta do `.woff2`) e a 1ª dobra é conferida assim que as fontes ficam prontas, sem esperar transição; pré-condições conferidas, PT e EN em 390 e 1440 px. Vermelho antes da correção (opacidade 0 a 0,95), verde depois (3 rodadas).

## [1.24.1] - 2026-12-16

### Corrigido
- **Trajetória (`/trajetoria/` e `/en/trajetoria/`):** um marco que a troca de fonte (depois do script de entrada) empurrava para os últimos 8% da janela ficava na tela com opacidade 0, porque o IntersectionObserver tinha margem de -8% e não disparava. O observer agora não tem margem; o deslocamento de 2rem do marco escondido mantém a entrada visível. Achado no E2E do CI do PR 62 (Dependabot), em 1440 px.

### Testes
- `e2e/pedro/r3-s6-trajetoria-animada.e2e.ts`: reproduz o deslocamento de layout de forma determinística (espaçador sobre a lista que encolhe depois do `load`, sem service worker), confere as pré-condições (marco abaixo da dobra no script, dentro da faixa de baixo no fim) e exige que nada na 1ª dobra fique escondido, em PT e EN, 390 e 1440 px. Vermelho antes da correção.

## [1.24.0] - 2026-12-16

Revisão de comunicação do pedro.ailow.com.br pedida pelo Pedro em 15/12 (prompt `linkedin-2026-12-15/prompt-portfolio.md` da bancada de marca): a mesma pessoa do Instagram e do LinkedIn na primeira tela, em primeira pessoa, sem anúncio de candidatura.

### Alterado
- **Abertura da home (PT e EN):** título "Gestor que desenvolve tecnologia." ("I manage operations and build the software behind them."), subtítulo e primeira prova com o texto do Pedro, e as ações "Ver projetos" (casos) e "Falar comigo" (e-mail) acima da dobra em 390 px. CV, LinkedIn e e-mail seguem logo abaixo. Descrição de compartilhamento própria, com até 160 caracteres.
- **Projetos da home:** cada cartão abre com a pergunta de quem usa o sistema (SGI: "Quem produziu este pedido?"; Cloud: "Como registrar uma venda no balcão pelo celular?"; Pulse: "O painel conta o que o tear produz?"); versões, commits e latência ficam nos cases.
- **Especialidades (`/para/*`, PT e EN):** apresentadas pelo trabalho feito ("Implantação junto ao cliente", "IoT industrial", "Produto de ERP e back-office", "Automação e IA aplicada"); sem requisitos de vaga, sem lacuna de currículo e sem plano com prazo. Os limites técnicos honestos ficam em "Limites atuais". URLs mantidas.
- **CV e variantes:** título igual ao da home, resumo sem a lista de funções procuradas; rótulos "Para a sua vaga" e "Lacuna" trocados por "Especialidades" e "Ainda sem projeto".
- **Copel:** entrada em 2015 (no suporte à operação) e o cargo atual de sócio-gestor deixam de aparecer como a mesma data, na home, no CV, na trajetória, no case de gestão e na evidência `gestao-socio-gestor-copel` (id e data preservados).
- **Formação:** a credencial FullCycle com o nome oficial ("Formação FullCycle - Engenharia de Software", Geração Tech).
- **Foto do Pedro:** retrato novo no CV (página, papel e os 6 PDFs), no pedro.ailow.com.br e na página /apresentacao e na imagem de compartilhamento de ailow.com.br.

### Testes
- `test/pedro/comunicacao-2026-12-15.test.ts` trava a abertura, as perguntas dos cartões, a credencial e a regra de entrada na Copel; `build-pedro.test.ts` varre o HTML real de todas as páginas (fora do diário, que preserva o histórico) atrás de linguagem de candidatura. Cada regra tem canário. Testes antigos que travavam o texto revogado foram atualizados com a origem da decisão; "varejo" ganhou exceção local só para o subtítulo literal do Pedro.

## [1.23.0] - 2026-12-11

Primeira colheita do portfólio (skill `atualizar-portfolio`): itens 1 a 5 autorizados pelo Pedro em 11/12 (`docs/pedro/colheita/REGISTRO.md`).

### Adicionado
- **Sebrae Comunica 2026 (10/12/2026, Copel homenageada no eixo Reconhecimentos do Território):** entrada #129 no diário (prova pública: o post do Instagram), evidência `midia-sebrae-comunica-2026`, marco na trajetória e linha no CV (PT e EN).
- **Mídia:** categoria nova "Reconhecimentos" com o vídeo do dia (2 min 41 s, 9:16, legendas em português e inglês), hospedado no próprio site como as outras peças longas (anexo da release `midia-longa-2026-12-10`, conferido por checksum na imagem). A página passa a ter 21 vídeos em 8 categorias.
- **Colheita do portfólio:** `scripts/colheita.mjs` varre, desde a última análise (`docs/pedro/colheita/estado.json`), as conversas do Cursor e do Claude Code de todos os projetos, o git dos repositórios tocados e a bancada de vídeo, e grava um digest mascarado em `.private/` (fora do git). A data só avança depois da decisão do Pedro.

### Corrigido
- **PDFs do CV com texto sobreposto:** na página 2, o cargo seguinte era impresso por cima do fim do anterior (5 dos 6 PDFs, também na `main`). No papel, o artigo, as seções, o cargo e a lista de itens deixam de ser grid e o espaçamento vira margem; os 6 PDFs foram regenerados, com 0 linhas sobrepostas medidas e o mesmo número de páginas.

## [1.22.1] - 2026-12-10

### Corrigido
- **Entrar num fluxo do case do n8n pelo endereço (`#fluxo-…`):** o seletor podia sumir da tela quando o navegador refazia a rolagem nativa da âncora depois do carregamento (falha intermitente do E2E no CI do `main` em `a750bd5`). O painel aberto pelo endereço ganha `scroll-margin` até o topo da moldura, e qualquer rolagem até ele para com seletor e desenho juntos. E2E novo simula a rolagem nativa depois do `load`; o JS da página segue em 2,00 de 2 KiB.

## [1.22.0] - 2026-12-10

Rodada 3 do pedro.ailow.com.br: 42 itens do áudio "Aprimoramentos" e do chat de 10/12 (backlog e status final em `docs/pedro/rodada-3/PLANO.md`; decisões D-R3-* em `docs/pedro/DECISOES.md`).

### Adicionado
- **pedro.ailow.com.br instalável como app (PWA):** manifesto, ícones 192/512/maskable e service worker só da casca (nunca vídeo, legenda nem PDF). No app instalado o Voltar não sai do app, e o fundo já nasce na cor do tema, sem flash branco.
- **Cabeçalho:** monograma "PF" (o mesmo do ícone do app) antes de "Pedro Fernandes", que agora leva à home do idioma; o seletor de idioma usa o mesmo botão quadrado do tema.
- **Home:** a apresentação em vídeo (8 min 27 s) no quadro 16:9 do topo, com legendas em português e inglês e nenhum byte de vídeo antes do toque; a frase "da ideia à produção na indústria e no comércio"; a linha de formação (Administração, MBA FGV concluído em 2025, Engenharia de Software FullCycle e os certificados). "Por onde começar" mantido.
- **Vídeos longos hospedados no próprio site** (ADR 011): 8 peças (apresentação, filme do Projeto Final, episódios P1 a P3 e as entrevistas completas da UFC, da TV Cidade Record e da TV Verdes Mares), conferidas por checksum na imagem e servidas com Range.
- **Mídia:** 20 vídeos em 7 categorias com sumário no topo, as entrevistas de TV completas e com legenda, 4 fotos da palestra no Sindigráfica-CE e o selo "voz/avatar por IA" onde a bancada registra voz ou avatar gerados (inclusive os episódios P1 a P3).
- **CV reestruturado** (página e PDF, PT/EN e 4 variantes): 3 cargos em "problema → o que fiz → resultado", a Ailow contada como nascida de uma necessidade da Copel, 6 números com prova, formação, cursos e capacitações, e foto nova do acervo.
- **Stack com 38 itens em 7 grupos** (inclui front-end e o grupo "Vídeo e mídia"), cada um com como uso, problema e prova.
- **Cases técnicos atualizados para 10/12/2026** (SGI, Cloud, Pulse) e marcos novos na trajetória, como a implantação definitiva do Ailow Cloud na loja piloto em 09/12/2026.
- **Diário:** resumo executivo, sumário por tema e por mês, filtros por tema e período (sem JavaScript tudo aparece) e a prova em cada entrada; entradas #108 a #128 com o que a rodada construiu (a #110 foi fundida na #24; os números publicados não mudam).
- **Trajetória animada:** a linha se desenha com a rolagem, os marcos entram ao aparecer e o mais recente ganha destaque; nada se mexe com "reduzir movimento" e nada fica escondido sem JavaScript.

### Alterado
- **Fluxos do n8n** (case do pedro.ailow e Explorador do ailow.com.br): abrem inteiros e ajustados à tela, com o seletor colado ao quadro e os controles embaixo, como no editor do n8n; um fluxo pequeno não passa do tamanho natural (antes ficava ampliado ~1,4x em 1280 px).
- As provas das páginas em inglês abrem o diário em inglês.
- Case do Cloud: o problema agora parte da loja (cada venda passava por talão, maquininha e sistema no computador) em vez de uma frase genérica.
- A reportagem da Record aparece com o nome da peça, "TV Cidade Record", também no ailow.com.br.
- ADR 002 (revisão de 2026-12-10): frente `site` no feed e numeração mantida. Orçamento de peso de `/midia` de 270 para 450 KiB; teto da stack de 20 para 40 itens.
- Lighthouse CI do pedro também mede `/trajetoria/` e `/diario/`.

### Corrigido
- No celular de 360 px o menu do topo partia "TRAJETÓRIA" em "TRAJETÓRI / A"; os rótulos agora nunca quebram (E2E em 320 e 360 px).
- O quadro do Explorador colidia com a classe `.tela` da casca e o desenho ficava com a largura original, com as pontas fora da tela.

## [1.21.1] - 2026-12-10

### Corrigido
- pedro.ailow.com.br: a JetBrains Mono (datas, chips, meta dos cases) passa a ser pré-carregada como a Barlow. Sem isso, a troca de fonte empurrava o corpo do case: CLS de 0,278 em `/cases/pulse-iot-industrial` no Lighthouse 13.8, ≤ 0,049 depois (24 execuções). Teste no build com canário.

### Segurança
- `@lhci/cli` 0.16.1 → 0.17.0 (devDependency do job `lighthouse`): sai a cadeia `glob`/`rimraf` vulnerável (alerta #3 do Dependabot, GHSA-c6wh-w8c3-cv3g). Apex e pedro passam nas metas com o Lighthouse 13.8.
- Exceção EX-05 em `docs/excecoes.md` para o `css-what` < 8.1.0 dentro do `svgo` do Astro (alerta #6): não há versão corrigida na cadeia e ele só roda no build; revisão em 2027-01-10.

## [1.21.0] - 2026-12-09

### Adicionado
- **pedro.ailow.com.br, mídia completa da bancada:** 5 pacotes novos importados pelo contrato do ADR 008 (4 reels do Ailow Cloud, 26 a 34 s, e o E6 de "O que eu faço?", 76 s), todos com legenda em português e pôster, listados em "Mais vídeos" de `/midia` e `/en/midia`. Legendas geradas com Whisper local e revisadas contra os roteiros da bancada (PR #55).
- **pedro.ailow.com.br, case de gestão narrativo:** "Gestão: da compra de uma concorrente ao relatório que virou o SGI", em 9 capítulos (PT e EN), com linha do tempo de 10 marcos que levam aos capítulos, ícones de traço e animação só em CSS. Entrada #107 no diário (só no subdomínio, prova privada) e 3 evidências novas.
- **pedro.ailow.com.br, case 02 em formato fluxo** (áudio "Relato Case 02 n8n", 2026-12-09): "n8n: do primeiro servidor ao primeiro PCP e aos agentes de IA". A história, da VPS de 17/02/2025 ao Agente SGI, é desenhada como um fluxo do n8n: 11 nós que levam a 9 capítulos. O e-mail de boas-vindas da primeira VPS entra como documento. Um laboratório traz os 5 fluxos reais do ailow.com.br (PCP no Asana, LINA, transcritor, Agente de Produção e gateway), um por aba, com o mesmo Explorador (tocar no bloco, zoom, "Ver rodando", lista). 4 evidências novas (VPS, API do Conta Azul, PCP no Asana, transcritor).
- Formatos de case `narrativo` e `fluxo` no esquema, com testes e canários: capítulos de 5 a 10, marcos e nós apontando para capítulos que existem, fluxos que existem em `src/data/fluxos` e documento que existe em `public-pedro/documentos`.

### Alterado
- **ADR 008 (revisão de 2026-12-09):** teto de vídeo hospedado de 60 s e 8 MB para 90 s e 10 MB (cabe o E6; vídeo acima disso continua só por YouTube). Orçamento de peso de `/midia` de 240 para 270 KiB (5 pôsteres novos).
- Cases em ordem cronológica, do mais antigo ao mais novo (gestão, n8n, SGI, Pulse, Cloud), travada por teste a partir do início do período.
- O Explorador de fluxos (`Fluxo.astro`) aceita vários na mesma página (o script liga cada um uma vez) e controles em inglês; a saída padrão do ailow.com.br não muda.
- LINA marcada como descontinuada nas evidências (o público migrou para o portal do cliente).
- CV em PDF regenerado.

### Corrigido
- A animação da /trajetoria nunca rodava: o minificador punha `view()` dentro do atalho `animation` (teste no build com canário).

## [1.20.0] - 2026-12-08

### Adicionado
- **pedro.ailow.com.br, rodada 2** (plano e backlog de 30 itens em `docs/pedro/rodada-2/PLANO.md`; decisões D-R01..D-R50 em `docs/pedro/DECISOES.md`):
  - home com quadro de vídeo 16:9 no topo (por enquanto a foto como pôster, exceção D-R04 até 2026-12-15), grade de 6 ícones de app (Cases, CV, Stack, Diário, Trajetória, Mídia), seletor de idioma com bandeira e provas Ailow Cloud, Ailow Pulse e SGI Copel com ícone, "o que é", número e prova (3 colunas no desktop);
  - CV com foto, 30 competências em grupos (inclui as do LinkedIn), experiências em "problema → o que fiz → resultado" e os 10 certificados do LinkedIn; PDF base com 3 páginas e as 4 variantes com 2;
  - Stack em 6 grupos, cada tecnologia com "como uso", "problema que resolvi" e prova;
  - Trajetória em linha do tempo (19 marcos com data e prova);
  - Mídia com a escada da Na TV e os vídeos da bancada tocando no próprio site (`preload="none"`, pôster e legenda; sem YouTube), copiados para o `dist-pedro` no build sem duplicar no git;
  - versão em inglês com as mesmas rotas do português (teste de paridade de rotas) e versão do site no rodapé.

### Alterado
- Headline do subdomínio mais ampla: "Builder de produto: levo software e IA da ideia à produção, na indústria e no varejo"; a Copel aparece como a empresa da família onde o Pedro aprendeu operação e construiu os sistemas. As 4 funções procuradas sobem para logo depois das provas.
- Texto corrido justificado com hifenização; fundo com grade técnica e brilho na cor da marca, só CSS.

### Corrigido
- Contraste do número em destaque do CV no tema claro (1,59:1 → texto na cor de leitura com sublinhado amarelo).

## [1.19.0] - 2026-12-08

### Alterado
- **ailow.com.br fala como empresa** (Fase 6 da SPEC do subdomínio; `docs/pedro/04-separacao-ailow.md`): textos institucionais em voz B2B, h1 "Digitalizamos e sensorizamos a Copel.", colunas do Vem aí com "Usamos / Estamos testando / Estamos construindo". O link do bloco "Fundador" e os 301 das rotas pessoais estão prontos, desligados enquanto `PEDRO_PUBLIC_LAUNCH` for falso.
- **Estado real dos apps no site:** o `/pulse` mostra o Ailow Pulse v1.2.2 em produção (planta com cartões ao vivo, tela da máquina, PIN por papel) em vez de "ainda não há tela"; o Vem aí ganha o card do Pulse em uso, tira o coletor antigo e põe a conferência formal da v1.9 como próximo passo; o `/cloud` mostra a versão 1.13.0. A UI do Pulse passa a ser conteúdo público (ok do Pedro, 2026-12-08).
- **pedro.ailow.com.br com as respostas do Pedro:** headline para várias funções (software, Industrial IoT e IA aplicada), e-mail de contato, MBA FGV fev/2024–abr/2025 (LinkedIn), aquisição de uma concorrente na home e no CV, eval do Agente SGI (107 perguntas, 80,4% → 98,1%; fora do roteiro, 46% → 100%) também na entrada #091, 27 máquinas cadastradas com sensor no Pulse. Nenhum selo "pendente" sobra no subdomínio, e a versão EN deixa de mostrar "revisão pendente". CV em PDF regenerado.

### Corrigido
- `/cv` do subdomínio com CLS 0,236 (a lista de versões quebrava em 3 linhas com a fonte provisória e em 2 com a Barlow): as fontes de texto são pré-carregadas, e o Lighthouse do `/cv` vai de 0,88 para 1,0.

## [1.18.0] - 2026-12-08

### Adicionado
- **`pedro.ailow.com.br`, o site de carreira do Pedro** (ADR 010; plano e decisões em `docs/pedro/`). Segundo build Astro no mesmo repositório (`src-pedro/` → `dist-pedro/`), servido pela mesma imagem: o nginx escolhe o site pelo `Host`, e o Traefik ganha só o router `ailow-index-pedro` e o middleware `ailow-index-pedro-noindex`. Rotas: home (headline, 3 provas e contatos), `/cases` com 5 cases (SGI financeiro e NF-e, Pulse, Ailow Cloud, agentes de IA, gestão), `/para/fde`, `/para/iiot`, `/para/automacao` e `/para/produto` (requisitos de vagas reais × evidência, com o que ainda falta), `/cv` e variantes por família, `/stack` (15 tecnologias com nível e prova) e `/stack/todas`, `/trajetoria`, `/diario` (visão "pedro" do feed), `/midia` e a versão em inglês (`/en/…`, marcada "revisão do Pedro pendente"). Conteúdo em `content/pedro/`, com todo número vindo de `content/pedro/evidence.json` ou do feed; o que falta aparece como selo "pendente".
- **CV em PDF** (PT, EN e uma variante por família de vaga; 1 a 2 páginas), gerado do próprio site e versionado com o hash da fonte: o teste reprova PDF desatualizado ou com mais de 2 páginas.
- **Não indexável até o Pedro decidir:** `PEDRO_PUBLIC_LAUNCH = false`, `meta robots noindex, nofollow` em toda página, `X-Robots-Tag` no nginx e no Traefik, `robots.txt` com `Disallow: /`, sem sitemap e sem link do ailow.com.br para o subdomínio. Testes com canário provam as três camadas.
- **Diário com duas visões:** as entradas ganham `visibilidade` (`ailow`, `pedro`; padrão os dois) e `canonical`. O ailow.com.br mostra o que é visível na Ailow; o subdomínio, o que é visível no Pedro.
- **21 entradas novas no Diário de obra (085 a 106)**, de 24/11 a 02/12/2026: financeiro e NF-e do SGI, estoque, modo tablet, Agente SGI, Produção Têxtil 2.0, central de atendimento; Ailow Pulse v1.0.0 a v1.2.2 e o read model dos cartões; Ailow Cloud v1.9.0 a v1.13.0; o harness público; o Lighthouse no CI. 18 confirmadas com prova (16 aparecem no ailow.com.br; 2 só no subdomínio); 3 pendentes (não aparecem).
- ADR 010 listado na página Como este site é feito.

### Alterado
- `npm run build` e `npm run peso` rodam os dois sites; o Playwright ganha os projetos `pedro-390` e `pedro-1440` (porta 4330, servidor estático sem dependência); o job `lighthouse` do CI mede também o subdomínio (informativo).

## [1.17.0] - 2026-11-24

### Adicionado
- V16: **Lighthouse CI com orçamento de celular** (ADR 009). O CI ganha o job `lighthouse`, que roda o Lighthouse no perfil de celular sobre o build estático, nas rotas `/`, `/consultoria`, `/educacao`, `/trajetoria`, `/pedro` e `/explorar` (3 execuções por rota). Metas: desempenho ≥ 0,90, acessibilidade = 1, boas práticas ≥ 0,95 e SEO ≥ 0,95, mais JS e peso total por rota coerentes com `scripts/orcamentos-peso.json` e 0 recurso de terceiros. Roda no próprio runner, sem servidor e sem upload; é informativo até o Pedro decidir torná-lo obrigatório. Dependência nova: `@lhci/cli` 0.16.1 (versão exata).
- V16: **`/como-e-feito`, "Como este site é feito".** Os 9 portões que cada mudança atravessa (verify, E2E, acessibilidade, peso, zero terceiros, segurança, imagem, deploy com aprovação e Lighthouse), cada um com o job do CI e o link para o código ou o ADR no GitHub, e os números lidos do repositório no build (arquivos de teste, tetos de peso). Link no `/sobre`; entra no sitemap e ganha orçamento de peso (JS 2 KiB, peso 60 KiB). Um teste reprova portão com arquivo, job ou link que não existe e número digitado à mão.

## [1.16.0] - 2026-11-24

### Alterado
- V15: **desktop por rota.** Em telas a partir de 1280 px, sete páginas ganham layout próprio, sem mudar nada no celular. A home deixa a moldura de celular e vira uma tela larga: a frase ao lado da proposta, as duas portas lado a lado, o WhatsApp sob a primeira e os links "Conhecer a história" e "Diário de obra" sob a segunda, e os 7 apps numa fileira só. Na `/consultoria` e na `/educacao`, a frase fica à esquerda e a tese com o botão à direita; cada seção põe o título numa trilha à esquerda e o conteúdo ao lado; cada etapa do método mostra o "Na Copel" ao lado do que é feito, e o raio-x mostra a mensagem do WhatsApp ao lado das perguntas. Na `/na-tv`, cada entrevista põe a tarja (veículo, data, texto e prova) à esquerda e os trechos em vídeo à direita. O Diário de obra separa quem é e por onde filtrar (perfil, antes do primeiro commit, frentes e ferramentas) numa coluna à esquerda, com os 3 da visita e o feed à direita. O `/explorar` põe o título e o resumo de cada grupo ao lado dos cartões. A `/trajetoria` fica com metade da altura: a parada da esquerda e a da direita seguinte dividem a mesma faixa, em zigue-zague. O texto corrido segue com largura de leitura (até 72 caracteres).
- V15: um teste de navegador confere, em 1280 e 1440 px e nos 2 temas, as colunas lado a lado, a largura de leitura, nada fora do contêiner nem sob o rodapé, 0 rolagem horizontal e o axe; em 360 px, os mesmos pares continuam empilhados; e o título do cabeçalho cabe em 360 px em todas as páginas do sitemap. Outro teste reprova CSS de desktop fora do bloco de 1280 px.

## [1.15.0] - 2026-11-23

### Adicionado
- V18 (pedido do Pedro, 23/11): **`/trajetoria`, a linha do tempo que se desenha com a rolagem.** Um traço amarelo avança enquanto a pessoa rola (mouse ou dedo, rolagem nativa, sem travar nem pular), e cada parada aparece ao chegar no caminho: os marcos da vida e da fábrica, do primeiro emprego numa gráfica digital (2014) à integração direta com o banco (19/11/2026), e as entradas do Diário de obra que marcaram o caminho (o servidor próprio, os cursos de n8n, o primeiro commit do SGI, o Claude Code, a bancada de vídeo, o harness, o Projeto Final). Cada ferramenta entra como chip no ponto em que aparece pela primeira vez no Diário de obra ("entra aqui: n8n, Chatwoot…"), com link para a sua label, e um contador fixo mostra o ano e quantas ferramentas já estão no caminho. Entrada nova no feed com ferramenta nova vira ponto novo sem editar a página. No celular o traço fica à esquerda; em telas a partir de 1280 px, no centro, com as paradas alternando os lados. Sem JavaScript ou com movimento reduzido, tudo aparece de uma vez, com o traço inteiro.
- V18: a Trajetória ganha o 7º ícone na grade da home e links na `/apresentacao` (e no `/bio`), no `/sobre` e no Diário de obra; entra no sitemap e ganha orçamento de peso (JS 2 KiB, peso 60 KiB).
- V18: um teste reprova marco sem fonte (entrada confirmada do Diário de obra ou marca do áudio de 19/11), fora da ordem, com data diferente da entrada citada, e texto com valor, percentual, assunto de saúde ou vida pessoal, nome próprio fora da lista permitida, IP ou a grafia errada da marca (com canários); e confere que os chips batem com a primeira aparição de cada ferramenta no feed.

## [1.14.0] - 2026-11-20

### Adicionado
- V14 (ADR 007 itens 2 e 5): **IA no seu negócio**, um simulador estático por setor. Em `/ia-no-seu-negocio` a pessoa escolhe gráfica, têxtil, comércio ou serviço, e cada setor tem a própria página (`/ia-no-seu-negocio/grafica`, `/textil`, `/comercio`, `/servico`) com 3 usos em cada um dos 3 degraus da escada: no celular (Aprender), automação (Automatizar) e sistema (Sistema sob medida). Cada uso mostra o que o Pedro usa, na Copel ou no Cloud, com a entrada do Diário de obra ou o fluxo do Explorador que prova, e, ao lado, como o mesmo mecanismo ficaria no setor, marcado como sugestão. Gráfica e têxtil vêm direto das frentes da Copel; comércio e serviço só trazem usos cujo mecanismo já roda. Cada página termina com os dois caminhos, os cursos (`/educacao`) e a consultoria (`/consultoria`), e o WhatsApp com a origem do setor (`[ia-no-seu-negocio · gráfica]` e as demais). A escolha de setor são links: sem API de IA e sem script.
- V14: um teste reprova uso sem entrada ou fluxo que o prove, entrada inexistente ou não confirmada, número que não está na fonte, sugestão com número, "garantido", percentual e resultado sem prova (economia, aumento, redução), com canários. As 5 rotas entram no sitemap e ganham orçamento de peso; a escada da `/consultoria` e da `/educacao` ganha o link "Ver usos de IA para o seu setor".

## [1.13.0] - 2026-11-20

### Adicionado
- V13: **o Explorador ganha o modo foto.** Duas fotos do chão de fábrica com pontos para tocar: o quadro de comando de um tear antigo, com a parada de emergência e a botoeira (#047), e uma caixa de sensores do piloto, com fonte, proteção, gateway e as entradas dos sensores (#081). Tocar num ponto (ou Enter no teclado) abre o painel com o que é, em linguagem simples, e o detalhe técnico por baixo; Esc fecha e devolve o foco. "Ver como lista" mostra todos os pontos, também sem JavaScript. Os pontos nunca saem da imagem, nem no celular, e o painel não cobre o ponto escolhido.
- V13: as fotos são quadros de vídeos gravados na fábrica e na bancada, recortadas e revisadas uma a uma (sem pessoas, telas ou números de série; marcas de fabricantes borradas), em WebP de até 80 KB. As páginas `/explorar/quadro-de-comando` e `/explorar/caixa-do-gateway` entram no sitemap e no índice do `/explorar`, ao lado dos fluxos.

### Alterado
- V13 (ADR 008, revisão de 2026-11-20): foto estática entra por PR com revisão quadro a quadro; um teste reprova foto acima de 80 KB, arquivo fora de `public/explorar/fotos/`, foto sem referência e referência sem arquivo.

## [1.12.0] - 2026-11-20

### Adicionado
- V12 (ADR 007 item 5): **`/vem-ai`, o quadro Em uso · Em teste · Construindo · Próximo passo**, com a luz de estado do Pulso em cada coluna (luz acesa, meia luz, fita de obra e luz apagada: cor, padrão e palavra juntos). Sete cartões, cada um com uma frase que começa pelo verbo do estado ("Uso", "Estou testando", "Estou construindo", "O próximo passo é") e a prova no Diário de obra: o Cloud (#078), o Agente de Produção dos teares (#033) e o resumo diário de gestão (#054) em uso; a v1.9 do firmware (#080) e o coletor do Pulse (#076) em teste; a implantação dos sensores (#081) em construção; e a plataforma de monitoramento do Pulse como próximo passo. Em 360 px as colunas viram listas empilhadas, com um painel no topo que leva a cada uma; em tela larga, as 4 ficam lado a lado. Sem JavaScript próprio.
- V12 (ADR 006): o estado de cada cartão vem da própria entrada do Diário de obra; se a entrada mudar, o cartão muda de coluna e o build reprova o verbo antigo. Um teste reprova cartão sem fonte, data futura, prazo, promessa ("em breve", "até dezembro", "lançamento") e preço (com canários).
- V12: links para o Vem aí no Diário de obra e no `/pulse`; a rota entra no sitemap.

## [1.11.1] - 2026-11-20

### Corrigido
- V11 (ADR 002, ADR 006): **correções de conteúdo do Diário de obra a partir da colheita de IoT**, cada uma com a prova citada no campo `prova` da entrada. #063: as 25 entradas e o buffer de cerca de 4 dias são de 2 de setembro (em 31 de agosto eram 17), a v1.8 foi gravada só no gateway 1 e a leitura dos módulos usa o protocolo próprio do fabricante (sem "Modbus"). #056: a v1.6 foi escrita, mas nunca gravada em hardware. #081: a implantação dos sensores está em andamento, em parte das máquinas, com o mapa canal-máquina em conferência (`status_fato: construindo`, estado `open`); o `/pulse` deixa de dizer "todas as máquinas". #080: a conferência formal da v1.9 segue pendente (continua "em validação").

### Adicionado
- V11: duas entradas candidatas, #083 (firmware v1.7 do gateway 2) e #084 (gravação em campo dos dois gateways), com `verificacao: pendente`: não aparecem no site até a curadoria do Pedro. As 81 entradas publicadas seguem iguais, na mesma ordem.

## [1.11.0] - 2026-11-20

### Adicionado
- V09 (ADR 007 item 4): **lente "Para empresários / Para técnicos" no Diário de obra.** Dois botões no topo trocam a mesma entrada entre a leitura técnica (o changelog como sempre foi) e um resumo em frase simples, escrito só com o que a própria entrada diz. Entrada sem resumo mostra, na leitura para empresários, o título sem o prefixo técnico e a prova. A escolha vale só nesta sessão do navegador (sem cookie). Sem JavaScript, a página fica na leitura técnica e o resumo aparece rotulado "Para empresários:" em cada entrada de vitrine.
- V09: **"Os 3 que eu mostraria numa visita"** no topo do Diário de obra: o quadro de comando adequado às NR-10 e NR-12 (#047), os sete módulos do SGI na versão nova (#069) e o Cloud em produção (#078), uma por frente, todas confirmadas e entregues, cada uma com o link para a entrada.
- V09: campo opcional `resumo_dono` nas entradas, preenchido nas 26 entradas que a `/consultoria`, a `/educacao`, o Chão de Fábrica e a `/na-tv` citam. Ele passa pelo mesmo linter de conteúdo do resto (canário: um resumo com endereço IP derruba o build), não traz número que não esteja na entrada e não usa as frases fortes que o campo ainda não confirma.

### Alterado
- V09 (ADR 007 item 3): **o feed do `/pedro` passa a se chamar "Diário de obra"**, com o subtítulo "cada entrega, com data e prova". A URL `/pedro` e o `/pedro/feed.json` não mudam. Título da aba, preview de link, o ícone da home (agora "Diário"), links da `/apresentacao`, do Cloud e do Pulse, e as páginas de frente, de ferramenta e da stack deixam de dizer "portfólio" e "feed". A contagem e a ordem das 81 entradas publicadas não mudam (teste compara com a versão anterior).

## [1.10.0] - 2026-11-20

### Adicionado
- V08 (ADR 007): **`/chao-de-fabrica`, a série Chão de Fábrica episódio por episódio**, presa a um "cabo" vertical com o número de cada episódio num borne amarelo. #1 "Dois quadros na parede" (10 nov 2026) e #2 "O sinal chegou" (11 nov 2026) com os vídeos da série: o vídeo só baixa depois do toque (`preload="none"`, pôster próprio, legenda em português), a fala aparece numa legenda grande abaixo do quadro e cada um avisa "Narração com voz gerada por IA".
- V08: **#3 "Firmware v1.9" como relatório de campo** em texto: sintoma, hipótese, o que era, decisão e estado, só com o que está na entrada #080 do Diário de obra.
- V08 (ADR 006): cada episódio liga às suas entradas do Diário de obra (#081, #062, #076, #080). O que ainda não fechou leva a fita de **"em validação"**: o sensor em cada máquina (#081) e a v1.9 em campo (#080). Um teste reprova as frases fortes que o campo ainda não confirma ("todas as máquinas", "concluída", v1.9 "validada" ou "aprovada", "resolvido") e todo número que não esteja numa entrada citada ou na fala do próprio vídeo (com canário).

### Alterado
- V08: o Diário de obra (`/pedro`) e a `/na-tv` ganham o link para o Chão de Fábrica; `/chao-de-fabrica` entra no sitemap, indexável. A home não muda (a grade segue com 6 apps).
- V08: na `/na-tv` (e no Chão de Fábrica), **a caixa da legenda grande não reserva mais duas linhas vazias antes do play**: mostra só a dica numa linha pequena (de ~68 px para ~36 px) e passa a reservar as duas linhas no primeiro play, para nada pular entre uma fala e outra.

## [1.9.0] - 2026-11-20

### Adicionado
- V07 (ADR 007): **`/na-tv`, a história contada como escada**: a entrevista no programa Experiências Inspiradoras, da UFC (2025), a reportagem da TV Record (2025) e a entrevista na TV Verdes Mares, afiliada Globo (2026), em ordem, cada uma numa tarja de TV no Pulso (chapéu amarelo com o degrau, nome do veículo e data), só com o nome em texto, sem logo de emissora, e com a prova no Diário de obra (#012, #014, #037).
- V07: **os teasers "Improvisar sob pressão" e "A teoria na prática" dentro do degrau da UFC** (as duas falas são dessa conversa). Cada um com **perguntas que levam o player ao segundo em que a resposta começa** (o tempo vem da legenda `.vtt`; funciona no teclado, com foco visível) e uma **legenda grande abaixo do vídeo**. O vídeo só baixa depois do toque (`preload="none"`, pôster próprio) e toca um de cada vez. A Record e a afiliada Globo aparecem sem vídeo.
- V07 (ADR 005): componente próprio de **fachada do YouTube** (pôster, botão e aviso de privacidade; o iframe do `youtube-nocookie` só nasce no toque, até 1 KB de JS). Só aparece quando uma entrevista tiver o id do vídeo; hoje nenhuma tem, então nada aparece.

### Alterado
- V07: **`/pedro/entrevistas` responde 301 para `/na-tv`** (nginx) e sai do sitemap; `/na-tv` entra, indexável. O ícone de entrevista da home passa a se chamar "Na TV" e, como os links do `/pedro` e da `/apresentacao`, aponta para a rota nova.
- V07: o orçamento de peso passa a contar o pôster do vídeo (o `.mp4` e a legenda continuam fora). `/na-tv`: JS 1,09 KiB gzip (orçamento 10), peso 60,7 KiB (orçamento 150).

## [1.8.0] - 2026-11-20

### Adicionado
- V06 (ADR 005 e 008): **a `/apresentacao` (e a `/bio`) ganha o vídeo "O que eu faço?"**, no slot que já existia. O vídeo só começa a baixar depois do toque (`preload="none"`, pôster próprio, legenda em português); a página avisa que parte da imagem e da voz é gerada por IA. E2E conta as requisições: 0 de vídeo antes do toque, e o toque carrega o `.mp4` do próprio site.
- V06: **5 pacotes da bancada importados** com `npm run importar-midia` para `public/midia/<slug>/`, cada um em 720p (H.264 + AAC, até 60 s e 8 MB), com pôster WebP (até 80 KB) e legenda `.vtt`: os teasers das entrevistas P1 e P2, o Fixado 00 e os episódios #1 e #2 do Chão de Fábrica. As páginas que os usam vêm nas próximas sessões; o episódio E6 (mais de 60 s) fica para o YouTube.
- V06: teste de que todo arquivo em `public/midia` tem até 8 MB, que todo vídeo tem `.vtt` e pôster e que cada pasta ainda é um pacote válido (com canário que reprova arquivo grande, vídeo sem legenda e sem pôster).

## [1.7.0] - 2026-11-20

### Adicionado
- V04 (ADR 007): **`/educacao` ganha conteúdo, "Levar para minha instituição"**: IA para empresários e equipes, em linguagem de analista do Sistema S. Os formatos (palestra, oficina e trilha) aparecem marcados como **proposta**, sem duração nem preço: formato, duração, público e conteúdo são ajustados com a instituição. Áreas temáticas só com o que o Pedro pratica na Copel, cada uma com a entrada do Diário de obra que mostra.
- V04: **palco e mídia** só com fatos confirmados: a palestra na Sindigráfica-CE (#044), a visita do Sebrae e do SENAI para o vídeo do Sebraetec (#048), a reportagem da TV Record (#014) e a entrevista da UFC (#012), cada uma com o tipo do que foi (palestra, gravação, reportagem, entrevista). "Do outro lado da mesa": a fábrica atendida pelo Sebraetec e os cursos no IEL, na FIEC e no Sebrae.
- V04: **kit do analista**, uma ficha com quem é, formação (MBA e IA aplicada a negócios na FGV, IEL e FIEC, FullCycle 4.0), palco e mídia, áreas temáticas, duração e valores ("combinados com a instituição"), credenciamento ("consulte a sua instituição": nenhum requisito sem fonte oficial lida, e a página nunca diz "credenciado") e o WhatsApp com a marca `[educação]`.
- V04: a escada *Aprender → Automatizar → Sistema sob medida* com o **Aprender em destaque** ("Você está aqui", borda mais grossa) e o degrau seguinte levando à `/consultoria`.
- Textos em `src/data/educacao.ts`; `test/v04-educacao.test.ts` exige entrada confirmada para cada fato, todo número numa delas, nenhum número nos formatos e reprova carga horária, preço, "credenciado" e requisito de edital (canários).

### Alterado
- V04: `/educacao` sai do noindex do placeholder e entra no sitemap, com título e descrição próprios. A página não tem script próprio: JS da rota 0,70 KiB gzip (o do layout; orçamento 10), peso 15,5 KiB (orçamento 150).

## [1.6.0] - 2026-11-20

### Adicionado
- V03 (ADR 007): **`/consultoria` ganha conteúdo, "Faz aqui na minha"**. O método em 4 etapas (diagnóstico no chão de fábrica, protótipo, implantação, operação), cada uma com o que aconteceu na Copel, a fábrica do Pedro e cliente zero, e as entradas do Diário de obra que provam (#048, #047, #067, #032, #062, #081, #080, #033, #054). A escada *Aprender → Automatizar → Sistema sob medida* (o "Aprender" leva aos cursos, `/educacao`) e os casos: Copel e o Cloud com a loja piloto. Os textos ficam em `src/data/consultoria.ts`, e um teste exige que cada bloco cite entradas confirmadas e que todo número do texto esteja numa delas.
- V03: **raio-x de 5 perguntas** (processo que dói, como mede hoje, pessoas, turnos, sistema atual) em forma de ordem de serviço. A mensagem é montada no aparelho, aparece antes de enviar e abre no WhatsApp com a marca `[consultoria]` (`mensagemRaioX` e `linkRaioX` em `src/config/contato.ts`). Nada vai a servidor e nada fica guardado: E2E conta 0 requisição ao preencher e só a abertura do `wa.me` ao enviar, e confere o texto da URL.

### Alterado
- V03: `/consultoria` sai do noindex do placeholder e entra no sitemap, com título ("Consultoria sob medida para empresas") e descrição próprios. JS da rota 1,6 KiB gzip (orçamento 10), peso 16,3 KiB (orçamento 150).

## [1.5.0] - 2026-11-20

### Adicionado
- V02 (ADR 007): **home v2 com duas portas de mesmo peso**: "Fazer na minha empresa" (consultoria sob medida) leva a `/consultoria` e "Levar para minha instituição" (cursos de IA) leva a `/educacao`. Abaixo delas, o "Falar no WhatsApp", "Conhecer a história" (menor, abre a `/apresentacao`) e o link secundário "Diário de obra" (`/pedro`). A grade de apps continua logo abaixo, sob uma linha de pulso. Em 360x640 a frase, as portas, o contato e a história cabem sem rolar, acima do rodapé (E2E mede contra o contêiner e o rodapé em 360, 375, 1280 e 1440, nos 2 temas).
- V02: fundo de pulso que bate no toque: um anel e a onda de um batimento nascem no ponto onde o dedo tocou, atrás do conteúdo (nunca cobre texto). Todo o JS da home (tema + pulso) fica em 0,67 KiB gzip, orçamento 10; com movimento reduzido, nada anima (E2E confere o estilo computado).
- V02: `/consultoria` e `/educacao` com placeholder honesto ("Em construção", a frase da oferta e o WhatsApp com a origem de cada página, `[consultoria]` e `[educação]`). Ficam fora do Google até ganharem conteúdo (V03 e V04); orçamento de peso próprio (JS 10 KiB, peso 150 KiB).

## [1.4.0] - 2026-11-20

### Adicionado
- F5: **Explorador dos fluxos do n8n** (`/explorar` e uma página por fluxo). Cinco fluxos reais, do mais simples ao mais complexo: transcritor de áudio (5 passos), agente de produção dos teares (14), do gateway ao banco (22), lançamento do PCP no Asana (45) e LINA, atendimento no WhatsApp (70). O desenho reproduz a posição e as ligações do editor do n8n (ligações de IA tracejadas); tocar ou dar Enter num passo abre o painel com o que ele faz; zoom, arrastar, "Ver rodando" (desligado com movimento reduzido) e a alternativa "Ver como lista" para teclado e leitor de tela. SVG gerado no build; 1,4 KiB de JS.
- Os dados (`src/data/fluxos/*.json`) são uma versão **derivada e saneada**, gerada fora do repositório a partir do export do n8n (lista de permissões: posição, categoria, rótulo revisado, ligações). Notas adesivas, parâmetros, credenciais, IDs e URLs não entram; nomes de pessoas viraram papéis. `test/fluxos.test.ts` valida o esquema e reprova URL, e-mail, IP, id do n8n, número longo e campos do n8n (canário com um nó sujo).
- Cards do diário com fluxo ganham "Explorar o fluxo, passo a passo"; o perfil do `/pedro` ganha "Fluxos do n8n (5)". As 6 rotas novas entram no sitemap.

### Segurança
- `docs/execucao/v2/` no `.gitignore`: o trabalho do v2 (estratégia, colheita, transcrições) fica local até o Pedro decidir.

## [1.3.0] - 2026-11-20

### Adicionado
- F0 (trilha rápida): o site entra no Google. As rotas públicas ficam indexáveis, com `robots.txt`, `sitemap.xml` e `link rel="canonical"` (`src/config/indexacao.ts`). Ficam de fora (noindex) as versões, o `/bio`, as labels do feed e o cartão. E2E confere que as páginas sem noindex do `dist/` são exatamente as do sitemap.
- F0: preview de links (Open Graph e Twitter card) em todas as páginas, com a imagem `public/og/ailow.png` (1200x630, 148 KB), gerada por `scripts/og.mjs` só com arquivos locais (fontes do site, foto e logo oficial recolorida).
- F0: contato por WhatsApp autorizado pelo Pedro (`src/config/contato.ts`, fonte única). Botão "Falar no WhatsApp" na home, na `/apresentacao` e no `/bio`, com mensagem pronta que diz a origem (`[site]`, `[apresentação]`, `[instagram]`). O e-mail ainda não é publicado: o domínio não tinha registro MX em 2026-11-20.
- F0: `/bio`, destino do link da bio do Instagram (mesmo conteúdo da apresentação, fora do Google).

### Alterado
- F0: a home diz o que o Pedro faz ("Digitalizei e sensorizei a minha fábrica." + consultoria e cursos de IA para empresários) no lugar do cartão "AILOW / ailow.com.br"; espaçamentos compactos em telas baixas e título de tamanho fixo dentro da moldura do desktop, com E2E de que os 6 ícones ficam acima do rodapé em 360x640 e 1280x800.
- F0: a `/apresentacao` mostra quem é o Pedro sem precisar abrir a foto; a apresentação vira componente (`src/components/Apresentacao.astro`), usado também pelo `/bio`.
- F0: a trava do Voltar sai da home e fica só no cartão instalado (ADR 003 item 4 revisto; exceção EX-03 à UXM-03). Quem chega por link volta à origem.
- F0: títulos das abas sem repetição ("Sobre a empresa", "Versões do site", "Stack de ferramentas", "Apresentação de Pedro Fernandes").

### Segurança
- Imagem base do nginx de `1.30.6` para `1.31.7` (mainline, Alpine 3.24): o Trivy do job `imagem` passou a barrar 4 CVEs CRITICAL e 2 HIGH do nginx 1.30.6-r1 (corrigidas no 1.30.7-r0), e a imagem `nginx-unprivileged` 1.30.7 não foi publicada. A v1.2.0 em produção tem a mesma base; este deploy a corrige.

### Corrigido
- F0: sócio da Copel desde **mai/2015** (o `/pedro` dizia jan/2015; confirmado pelo Pedro em 2026-11-20).
- F0: `/sobre` não promete mais "alertas e dashboards" (o Pulse ainda não tem painel); `/pulse` diz o estado real: sensores em todas as máquinas, dois gateways, firmware v1.9 em validação em campo desde 19/11/2026.

## [1.2.0] - 2026-11-19

### Adicionado
- S12e: a versão do site (`v1.2.0`, lida do `package.json`) no rodapé da home e das páginas internas, como link para `/versoes`, que mostra o histórico de todas as versões publicadas lendo este `CHANGELOG.md` no build. O cartão de visita fica sem o rodapé. Como o cartão é rota escondida, a página de versões omite a rota dele ao ler este arquivo.
- Workflow `Publicar imagem`: passo que falha se a tag `vX.Y.Z` não for igual à versão do `package.json`.

### Alterado
- S12e: a logo das páginas passa do ciano para o amarelo canário (`--amarelo`); no tema claro ela fica sobre uma pastilha grafite (`--logo-fundo`), porque amarelo sobre o papel `estudio` dá 1,4:1.

## [1.1.1] - 2026-11-19

### Corrigido
- Ícones alinhados ao app: o A oficial em amarelo (`--amarelo`) sobre o grafite, no lugar do ciano da marca, nos 3 ícones do PWA do cartão. Site inteiro ganha favicon (`/favicon.svg` e `/favicon-32.png`) e `apple-touch-icon`. Gerados por `scripts/icones.mjs` a partir de `public/logo.svg` (intocada) e travados por `test/icones.test.ts`: cores, tamanhos, opacidade e zona segura do maskable; canário com o ícone antigo reprova.

## [1.1.0] - 2026-11-18

### Adicionado
- S12b: `/pedro/stack` com as 88 ferramentas do catálogo em 10 categorias (com e sem entrada no feed) e link "Stack (88)" no perfil do `/pedro`.

### Alterado
- S12b: entrada #080 (firmware v1.9, segue aberta) com o relato de 18/11/2026: v1.9 gravada nos dois gateways, validação em campo a partir de 19/11. #081 coerente.

### Corrigido
- S12c: seta Voltar em laço (label ↔ `/pedro`), Voltar do sistema com o dialog do avatar aberto saindo da página e toque duplo andando 2 telas; E2E de regressão com 11 cenários (PR #21).

### Corrigido
- CI: versiona a pasta da collection `prs` (PR #1).
- Dependabot: ignora major de `typescript` (o `@astrojs/check` 0.9.12 aceita só `^5 || ^6`) e de `@types/node` (segue o Node 22).
- `@types/node` volta de 26.6.6 para 22.20.5 (o #3 subiu o major antes do `ignore`; os tipos seguem o Node 22 do `.nvmrc`).

### Adicionado
- S06, `/pedro` no Pulso: perfil, bloco "Antes do primeiro commit", feed de cartões de PR (só `confirmado`, mais recente no topo, `+ferramenta` derivado), painel "Ferramentas" derivado e 87 páginas estáticas `/pedro/label/<slug>` (ferramenta ou `escopo-<frente>`). Código em `src/changelog/labels.ts`, `src/components/CartaoPR.astro`, `src/styles/feed.css`; testes em `test/changelog/labels.test.ts` e `e2e/pedro-feed.e2e.ts`.
- S05, home como app + Voltar (ADR 003): `/` vira a tela inicial de celular (grade de 6 ícones SVG, papel de parede Pulso, moldura de aparelho no desktop), páginas internas mínimas "em construção" (`/pedro`, `/pedro/entrevistas`, `/pulse`, `/cloud`, `/sobre`, `/apresentacao`, todas `noindex`) com layout `App.astro`, transição nativa "abrir/fechar app" (`view-transition-name` ícone↔selo, zero JS) e trava do Voltar (≤ 1 KB gz) que nunca deixa o navegador sair da home. E2E em `e2e/home-app.e2e.ts`; rotas novas em `scripts/orcamentos-peso.json`.
- S04, fundações do Pulso de produto (ADR 003): tokens em rem com tema escuro (padrão) e claro derivado (`src/styles/`), fontes Barlow, Barlow Condensed e JetBrains Mono auto-hospedadas (`@fontsource`, OFL), layout base com tema sem flash, botão de tema, `@view-transition` e logo oficial em máscara (`src/layouts/Base.astro`, `public/logo.svg`).
- Playwright + axe (`npm run e2e`, pasta `e2e/`): sem scroll horizontal em 360 e 1280 px nos 2 temas, axe sem serious/critical, zero requisição externa, tema persistente, logo com a assinatura oficial.
- Teste de contraste dos tokens (`test/contraste.test.ts`) e orçamento de peso por rota (`scripts/peso.mjs`, `scripts/orcamentos-peso.json`, dentro do `verify`).
- Job `e2e` no CI.
- Job `seguranca-sast` (Semgrep 1.185.0) no CI.
- `.github/dependabot.yml` (npm e GitHub Actions, semanal, minor/patch agrupados).
- Threat model, matriz de acessos, inventários de interfaces e de rotinas (`docs/seguranca/`, `docs/auditoria/`).
- `docs/harness-adoption.md`, `docs/ia.md`, `CONTRIBUTORS.md`, `SECURITY.md` e este `CHANGELOG.md`.

## [1.0.0] - 2026-11-18

Primeira versão publicável do site `ailow.com.br` (a tag `v1.0.0` é criada depois do merge).

### Adicionado
- S12, deploy: stack Swarm `ops/stack/index.yaml` (Traefik, HSTS de 1 ano, `www` redireciona para o apex), `ops/deploy/ssh-entrada.sh` e `deploy.sh` (comando forçado, saúde de dentro do container, reversão automática), workflows `Publicar imagem` e `Deploy` (approval no Environment `producao`), `scripts/deploy-test.sh` com canário e job `deploy-test` no CI, `test/deploy-stack.test.ts`, runbooks de deploy e rollback, ADR 004 e inventários de auditoria atualizados.
- S11, endurecimento: imagem nginx sem root, log JSON, CSP por hash, job `imagem` (Trivy), orçamentos de peso e de JS.
- S10, cartão de visita `/cartao/` (rota escondida, PWA, QR gerado no build, `wa.me`).
- S09, `/apresentacao` com avatar em pop-up e espaço para o vídeo.
- S08, `/pedro/entrevistas`.
- S07, páginas institucional, `/pulse` e `/cloud`.
- S06, `/pedro`: feed de PRs, rótulos derivados e painel de ferramentas.
- S05, home como app com transição nativa e trava do Voltar.
- S04, fundações do Pulso de produto (tokens, tema claro e escuro, fontes auto-hospedadas) e E2E com axe.
- S03, curadoria do feed (82 entradas, 81 confirmadas).
- S02, modelo do changelog (ADR 002) e linter de conteúdo público; S02b, governança do repositório (threat model, inventários, Dependabot, SAST).
- S01, scaffold Astro estático com `verify` e CI.

## [0.1.0] - 2026-11-18

Bootstrap do app (tier A).

### Adicionado
- S01: scaffold do site estático em Astro (ADR 001), Biome, Vitest, CI com `verify`, `seguranca-sca` e `seguranca-segredos`, template de PR, `CLAUDE.md` e `README.md`.
- S02: modelo do changelog do portfólio (ADR 002): esquema das entradas, regras de ordem e catálogos, linter de conteúdo público, feed em `/pedro/feed.json`.
- Exceções EX-01 e EX-02 em `docs/excecoes.md`.
