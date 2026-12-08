# Revisão com olhar de contratante (R4, 2026-12-08)

Papel: hiring manager de uma empresa de software que procura Forward Deployed Engineer, AI Solutions ou Product Engineer. Percurso em 390 px e 1440 px sobre o `dist-pedro` (servidor estático local), nos temas padrão: home, case (Pulse), CV, stack, trajetória, mídia, diário, home EN e CV EN. Os screenshots ficam em `D:/apps/_scratch/audio-pedro-cv-2026-12-08/r4/` (fora do git).

**Fechamento pelo orquestrador (Opus, 2026-12-08):** a R4 parou no limite de uso antes de terminar. O item 6 (mover "Por onde começar") foi decidido pelo orquestrador (autonomia delegada) e feito: as 4 funções vêm logo depois das provas, e o texto corrido ganhou o título "Como trabalho" / "How I work". Os itens 1, 3, 4 e 5 da lista "Para o Pedro" seguem com ele.

## O que convence em 10 segundos

- Quadro de vídeo com o rosto no topo e o selo "Apresentação em vídeo": humaniza antes de qualquer texto.
- Headline nova ("Builder de produto: levo software e IA da ideia à produção, na indústria e no varejo") diz função e escopo, sem prender a fábrica.
- Botão amarelo "Baixar CV (PDF) · 56 KB" logo na primeira dobra do celular, com LinkedIn e e-mail embaixo.
- Três cartões de prova (Ailow Cloud, Ailow Pulse, SGI Copel) com "o que é" em uma linha, um número e o link do diário. É o bloco mais forte: número com unidade e prova clicável.
- Cada case abre com "Em uma linha", cliente, período, status e as tecnologias; o p95 de 400–480 ms para 155–222 ms aparece em três lugares, sempre igual.

## O que gera dúvida ou objeção

1. **Copel é empresa da família e ele é sócio-gestor desde 2015.** O texto agora enquadra ("onde aprendi operação e construí os sistemas") e não esconde. A objeção que resta é de contratante: "ele quer sair da gestão e trabalhar como engenheiro de verdade?". A home diz as funções que procura, mas **não diz disponibilidade** (D-R03 proíbe inventar). Isso depende do Pedro.
2. **Quem mais usa o que ele construiu?** Os números são de uso interno (Copel) e de uma loja piloto. Está escrito com honestidade ("loja piloto"), o que é bom; um contratante vai perguntar por usuários e por carga real. Os cases já trazem o "o que ainda falta".
3. **Sem vídeo ainda.** O quadro é um pôster com ícone de play que não toca. Em 10 s o visitante pode tentar clicar e nada acontece. Está registrado como exceção D-R04 (revisão em 2026-12-15) e some quando o vídeo chegar.
4. **Prova "Dado do site" / "Informado pelo Pedro" na trajetória** (marcos de 2014 a 2021) é prova fraca. É honesto, mas um contratante lê como "sem prova". Só o Pedro pode trocar por documento verificável.
5. **Sem referência de terceiros** (cliente ou gestor falando). O site não inventa e não deve inventar.

## O que falta

- Uma frase de disponibilidade e de tipo de contrato (para o Pedro).
- Um link público de código (GitHub) ou demonstração navegável de um dos três produtos, quando o Pedro autorizar. Hoje a prova é o diário.
- Os 6 ícones da home são claros, mas a página não tem o "para quem sou útil": os links "Por onde começar" (FDE, IIoT, automação, produto) estão no fim da home, depois de 4 parágrafos. Num contratante apressado o melhor atalho está escondido. (Reordenar o conteúdo é texto factual já existente; deixei para o Pedro decidir por tocar na ordem aprovada do T07.)

## Problemas visuais e de texto

| # | Onde | Achado | Situação |
|---|---|---|---|
| V1 | Home 390 px | O fim dos CTAs ficou em 849 px, 5 px abaixo da dobra de 844 px (o h1 novo ocupa 4 linhas). O E2E W6 (L-0015) reprovou. | Corrigido: h1 do celular um passo menor (`clamp(1.75rem, 8vw, 2.25rem)`). |
| V2 | CV, tema claro | Números em destaque (`.cv-numero`) em amarelo sobre branco: contraste 1,59:1; o axe reprovou 10 rotas de CV nos 2 projetos. | Corrigido: texto na cor de leitura, amarelo como sublinhado. |
| V3 | Case 390 px | Resumo, ficha (cliente, período, status), tecnologias e "Em uma linha" colados sem respiro. | Corrigido: margens em `.resumo-case`, `.meta-case` e `.chips`. |
| V4 | Texto justificado em 390 px | Linhas com buracos ("três   rodadas,   um   MVP   de   oito   teares", "Forward   Deployed   Engineer   e   AI   Solutions"). É o "rio" que o D-R01 mandou vigiar. | Mitigado com `hyphenate-limit-chars: 6 3 2` (mais quebras por palavra). Não removi o justificado: o pedido do Pedro é explícito. Recomendo reavaliar em 360 px depois de ver o resultado. |
| V5 | Home, subheadline | "Fortaleza-" / "CE" em linhas separadas. | Mitigado com `text-wrap: pretty`. Troca por hífen não separável exigiria checar o glifo na fonte; não mexi no texto. |
| V6 | Trajetória, 1º parágrafo | A linha-resumo "Sócio-gestor, Copel, 2015–atual. Fundador, Ailow, out/2025–atual." é justificada e estica os espaços. | Aberto (é texto do conteúdo, num parágrafo normal). Sugestão: alinhar à esquerda parágrafos de menos de 3 linhas. |
| V7 | Mídia 390 px | Os trechos da UFC são verticais (9:16) e ocupam uma tela inteira cada. Ritmo lento para quem só quer ver "apareceu na TV". | Aberto (depende do formato dos vídeos da bancada, ADR 008). |
| V8 | Diário 390 px | Abre direto na entrada mais nova (#105, sobre orquestração de subagentes), sem frase que diga o que é o diário nem filtro por tema. | Aberto; a visão "pedro" do feed é decisão da D-P03. |
| V9 | Rodapé | `v1.19.0` na página; vai a 1.20.0 neste commit de versão. | Ok depois do bump. |

Pontos positivos conferidos nos screenshots: faixa de 6 ícones com a página atual marcada, seletor de idioma com bandeira, quinas retas e Barlow Condensed nos títulos, linha do tempo da trajetória legível em 390 px (ano grande, título, prova), stack em cartões com nível em texto e marcador (nunca só cor), certificados do CV em cartões.

## Inconsistências PT × EN

- O diário EN mostra as entradas em português (por decisão D-R41: traduzir seria inventar fato); há aviso curto em inglês. Um contratante que só lê inglês perde o conteúdo mais forte do site. Prioridade média; custa traduzir 20+ entradas com a revisão do Pedro.
- A legenda `.vtt` dos vídeos de mídia também é em português na página EN, com aviso.
- Rótulo "Path" para Trajetória no EN (PT: "Trajetória"): curto e compreensível, mas "Career" seria mais comum. Troca de rótulo de UI em `src-pedro/config/apps.ts`; deixei como está porque os testes E2E da R2 (`APPS_EN`) travam "Path" e a troca é decisão de rótulo do Pedro.
- Rotas: paridade total conferida pelo critério 1 (os conjuntos PT e EN do `dist-pedro` são iguais).

## Lista priorizada de correções

1. (Feito) CTAs acima da dobra em 390 px.
2. (Feito) Contraste do número em destaque no CV, tema claro.
3. (Feito) Respiro entre as seções do topo do case.
4. (Mitigado) "Rios" no texto justificado e quebra "Fortaleza-CE".
5. (Para o Pedro) Frase de disponibilidade e tipo de contrato na home e no CV.
6. (Para o Pedro) Mover "Por onde começar" (as 4 funções) para logo depois dos cartões de prova.
7. (Para o Pedro) Prova melhor para os marcos de 2014 a 2021 da trajetória.
8. (Para o Pedro) Gravar o vídeo (o quadro some a exceção D-R04 em 2026-12-15) e decidir se traduz o diário para o EN.
9. (Aberto, baixo) Alinhar à esquerda os parágrafos curtos justificados e rever o ritmo dos vídeos verticais na mídia.

## Para o Pedro (máx. 5)

1. Uma frase de disponibilidade ("aberto a vagas em tempo integral a partir de…" ou o que for verdade).
2. Mover "Por onde começar" para o topo, logo após as provas?
3. Documento ou link verificável para 2014, 2015 e 2021 na trajetória.
4. Vídeo de apresentação (roteiro em `roteiro-video-apresentacao.md`): grave até 2026-12-15 ou renove a exceção.
5. Quer o diário traduzido para o inglês (com a sua revisão) ou segue em português com aviso?
