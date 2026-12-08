# Roteiro do vídeo de apresentação (A03) — pedro.ailow.com.br

Formato: 16:9, 75 s (faixa aceita: 60–90 s), gravado pelo Pedro, olhando para a câmera, falando a um contratante.
Fala em português do Brasil; legenda em inglês (arquivo `.vtt` à parte, para o site EN). Cerca de 190 palavras faladas (ritmo de 2,5 palavras por segundo).
Regra de ouro: só fato com fonte. Cada número abaixo aponta a evidência do `content/pedro/evidence.json` e a entrada do diário.

## Roteiro por cena

| # | Tempo | Fala (PT) | Legenda (EN) | Tela / B-roll | Prova |
|---|---|---|---|---|---|
| 1 | 0–5 s | "Eu levo software e IA da ideia até a produção. E já fiz isso no varejo e na indústria." | "I take software and AI from idea to production. I have done it in retail and in industry." | Pedro em plano médio, sem corte. No fim da fala, entra o texto na tela: **Builder de produto** | Headline do site (`home.pt.md`) |
| 2 | 5–20 s | "Sou o Pedro Fernandes, de Fortaleza. Fundei a Ailow em outubro de 2025 e, desde 2015, sou sócio-gestor da Copel, a fábrica da minha família, onde aprendi operação e construí os sistemas. Procuro funções de Forward Deployed Engineer, IA aplicada, Industrial IoT e produto de ERP." | "I am Pedro Fernandes, from Fortaleza. I founded Ailow in October 2025 and, since 2015, I have been managing partner of Copel, my family's factory, where I learned operations and built the systems. I am looking for Forward Deployed Engineer, applied AI, Industrial IoT and ERP product roles." | Pedro em plano médio. Legenda de apoio na tela, uma de cada vez: **Ailow · out/2025**, **Copel · 2015**, e as 4 funções em lista curta | `gestao-fundacao-ailow` (feed #16); `gestao-socio-gestor-copel` (spec §1); funções em `/para/*` |
| 3 | 20–30 s | "O Ailow Cloud é um SaaS para lojistas. Fiz o discovery numa loja de moda íntima e, em 13 de novembro de 2026, a versão 1.0.0 entrou em produção." | "Ailow Cloud is a SaaS for store owners. I ran discovery at an intimate apparel store, and on November 13, 2026, version 1.0.0 went into production." | Gravação de tela do Cloud (o Pedro grava, com dados de teste, sem nome de loja nem de cliente): tela de venda e lista de produtos. Cartão na tela: **v1.0.0 · 13/11/2026** | `cloud-v1-0-0-producao` (feed #78); `cloud-discovery-loja-piloto` (feed #70) |
| 4 | 30–40 s | "O Ailow Pulse conta a produção das máquinas, do sensor ao painel. Hoje são 27 máquinas da fábrica com sensor cadastrado." | "Ailow Pulse counts machine production, from sensor to dashboard. Today 27 of the factory's machines are registered with a sensor." | Foto ou vídeo dos quadros de sensores na parede (pacote da bancada `chao-1-dois-quadros`, já publicado) e gravação de tela da planta ao vivo do Pulse, sem nome de cliente. Cartão: **27 máquinas · 01/12/2026** | `pulse-piloto-novo-fabrica` (feed #81) |
| 5 | 40–50 s | "O SGI é o ERP da fábrica. Emite NF-e dentro do sistema, com mais de 20 Edge Functions de integração, escritas em agosto de 2026." | "SGI is the factory's ERP. It issues NF-e, the Brazilian e-invoice, inside the system, with more than 20 integration Edge Functions, written in August 2026." | Gravação de tela do SGI na lista de módulos, sem dados reais (nada de cliente, valor ou chave). Cartão: **+20 Edge Functions · ago/2026**. Não mostrar KPI do SGI | `sgi-nfe-brasil-nfe` (feed #59) |
| 6 | 50–68 s | "Quando algo quebra, eu meço, mudo uma coisa de cada vez e meço de novo. O p95 dos cartões do Pulse estava em 400 a 480 milissegundos, acima da meta. Não mexi na meta: mudei o desenho, duas vezes, medindo depois de cada mudança. Ficou entre 155 e 222." | "When something breaks, I measure, change one thing at a time and measure again. The p95 of Pulse's machine cards was at 400 to 480 milliseconds, above the target. I did not touch the target: I changed the design, twice, measuring after each change. It ended between 155 and 222." | Tela dividida: à esquerda o número antigo (**400–480 ms**), à direita o novo (**155–222 ms**), animados no corte. Depois, por 3 s, a entrada do diário aberta no site | `pulse-read-model-p95` (feed #95) |
| 7 | 68–75 s | "Está tudo no meu CV, com a prova de cada número. Baixe o CV ou fale comigo pelo LinkedIn ou por e-mail." | "It is all in my CV, with proof for every number. Download the CV or reach me on LinkedIn or by email." | Pedro de volta ao plano médio. Cartão final: **pedro.ailow.com.br · Baixar CV · LinkedIn · e-mail** (os mesmos CTAs da home) | `ctas` de `home.pt.md` |

Cenas 3, 4 e 5 têm de caber em 10 s cada: se a fala passar, corte a segunda frase, não acelere.

## Dicas de gravação (5 linhas)

1. Enquadramento: plano médio, olhos na altura do terço superior, câmera na altura dos olhos, fundo limpo (a parede com os quadros de sensores serve de cenário, sem etiqueta legível).
2. Luz: de frente e de lado, suave (janela ou luz branca difusa), nunca com a janela atrás; sem sombra dura no rosto.
3. Áudio: celular ou microfone de lapela a um palmo da boca, sala sem eco, ventilador e máquinas desligados; grave 10 s de silêncio no início.
4. Fala: leia o roteiro uma vez, grave cena por cena em 2 a 3 tomadas, olhe a lente e não o texto; erro de número se regrava, não se corrige na legenda.
5. Entrega: horizontal 16:9, 1080p, arquivo de origem e legenda `.vtt` em PT; o vídeo entra no site só pelo pacote da bancada (ADR 008), com o ok do Pedro.

## O que não entra no vídeo

Nome de cliente ou de loja, IP, chave, tópico MQTT, número de fatura, KPI do SGI sem claim confirmado, valores em reais, e qualquer frase de disponibilidade ou de saída da Copel que não esteja escrita no repositório (D-R03).
