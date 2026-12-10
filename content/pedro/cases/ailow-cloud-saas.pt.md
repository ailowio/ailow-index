---
titulo: "Ailow Cloud: SaaS multiempresa, do discovery ao deploy"
cliente: "Loja piloto do Cloud (comércio de moda íntima)"
periodo: "out/2026 a dez/2026"
status: "producao"
stack: ["React", "Vite", "PWA", "WebAssembly", "Fastify", "Zod", "OpenAPI 3.1", "Postgres", "RLS", "Mantine", "Docker Swarm", "Traefik", "nginx", "GitHub Actions", "gitleaks", "Semgrep", "Trivy", "k6", "Schemathesis", "Spectral", "Playwright", "Prometheus"]
evidencias: ["cloud-discovery-loja-piloto", "cloud-api-fastify-rls-ci-seguranca", "cloud-testes-k6-e2e-slo", "cloud-rnf02-reprovado-tres-rodadas", "cloud-v1-0-0-producao", "cloud-v1-9-0-ondas", "cloud-v1-10-0-produtos-modelagem", "cloud-v1-13-0-rodada-48-melhorias", "agentes-orquestracao-subagentes", "formacao-fullcycle-4-0", "cloud-implantacao-loja-piloto", "cloud-leitor-qr-iphone-zxing", "cloud-front-react-mantine-pwa"]
familias: ["A", "C"]
resumo: "SaaS multiempresa com RLS: discovery em 26 a 29/10/2026, v1.0.0 em 13/11/2026, v1.9.0 a v1.13.0 em nove dias e implantação definitiva na loja piloto em 09/12/2026, com leitor de QR no iPhone (v1.14.0)."
---

**Atualizado em 10/12/2026.** **Em uma linha:** do discovery com uma loja real (26 a 29/10/2026) a v1.0.0 em produção em 13/11/2026, cinco versões (v1.9.0 a v1.13.0) em nove dias, guiadas por pedidos de áudio do cliente, com E2E de 138 cenários verdes no CI, e a implantação definitiva na loja piloto em 09/12/2026, no celular do dono e do operador.

## Contexto

O Ailow Cloud é um SaaS multiempresa. Foi meu Projeto Final do curso FullCycle 4.0 (entregue em 16/11/2026) e, ao mesmo tempo, produto com cliente real: uma loja piloto de moda íntima. Fui o responsável pelo discovery, pelo PRD, pela arquitetura, pelo deploy e pelas rodadas de evolução.

Em 09/12/2026 o Cloud foi implantado de forma definitiva na loja piloto (Marcant), no celular do dono e no do operador, segundo o meu relato. É o ponto em que deixa de ser uma série de versões testadas com o cliente e passa a ser o app que a loja usa. O repositório é aberto e tem 23 ADRs.

## Problema

Na loja piloto, cada venda passava por três ferramentas: o talão, a maquininha e o sistema no computador. O dono não é técnico e pede as mudanças por áudio, com vários módulos na mesma mensagem: o sistema tinha de nascer do zero, chegar ao celular do balcão e continuar evoluindo na velocidade desses pedidos, sem que a pressa misturasse o código das frentes em paralelo. O discovery foram cerca de 111 minutos de conversa gravada e uma visita à loja em 29/10/2026; o primeiro rascunho da tela de venda foi feito no papel, na loja, junto com o cliente. Dali saíram a síntese, as jornadas e o PRD.

## Restrições

- Isolamento por empresa: dado de uma loja nunca aparece para outra (RLS no banco).
- Requisito de latência (RNF-02) tratado como critério de aceite, com teste de carga.
- Deploy em produção só com aprovação humana: o pipeline dispara e para esperando o meu clique.
- Pedidos do cliente chegam por áudio, misturados entre módulos, e as frentes em paralelo não podem misturar código.

## Decisões e trade-offs

- **Contrato primeiro:** API em Fastify com contrato OpenAPI 3.1 e validação com Zod; testes de contrato com Spectral e Schemathesis.
- **RLS por empresa** no Postgres: o isolamento fica no banco, e não só na aplicação.
- **CI de segurança desde a primeira versão:** verify, gitleaks, Semgrep, SCA e Trivy (10/11/2026).
- **Infraestrutura simples:** Docker Swarm com Traefik e nginx. Custo: sem nuvem gerenciada nem IaC (lacuna que declaro em /para/fde).
- **Modelagem como eixo da grade (v1.10.0), decidida em ADR:** Slim e Plus viram um eixo ligado só às categorias que o usam, e o custo passa a poder ser por variação. Também decidi, em ADR, o horário comercial da empresa por dia da semana (ADR 022).
- **Só o CEP sai do sistema (ADR 021).** Na v1.13.0 o cadastro do cliente ganhou CPF, aniversário e endereço pelo CEP; a consulta ao ViaCEP leva apenas o CEP, e, se o serviço estiver fora, o endereço se preenche à mão.
- **PWA com service worker só de casca.** O app é instalável e abre a casca sem rede, mas nada da API (sessão, usuários, empresa) passa pelo service worker nem entra no cache.
- **Leitor de QR no iPhone com ZXing em WebAssembly (ADR 023, v1.14.0).** O Safari não tem o leitor nativo; a biblioteca é carregada só quando o nativo não lê QR e servida do próprio domínio, nunca de CDN. Alternativas descartadas por falta de manutenção: um leitor em JavaScript puro sem versão nova desde 2021 e outro que impõe o próprio controle de câmera. O custo: cerca de 946 kB na primeira leitura no iPhone.
- **Rodadas por áudio:** o áudio do cliente vira plano por onda ou por módulo; uma sessão orquestradora dispara um subagente por tarefa, no máximo dois por vez e um módulo de cada vez; cada tarefa é um branch curto, um PR e CI verde, e eu reviso o diff antes do merge.

## Arquitetura

Front em React 19 e TypeScript com Vite 8, React Router 8 e Mantine 9, como PWA; API Fastify com OpenAPI 3.1; Postgres com RLS por empresa. Pipeline no GitHub Actions: verify, gitleaks, Semgrep, SCA, Trivy, testes de contrato, carga com k6, quatro fluxos E2E com Playwright (a suíte cresceu para 135 e depois 138 cenários) e alertas de SLO (Prometheus). Deploy por pipeline no Docker Swarm atrás do Traefik, com aprovação humana.

## O que quebrou e como corrigi

- **RNF-02 reprovou em três rodadas em produção**, conforme o changelog da versão 1.0.1, que foi a primeira implantada pelo pipeline com aprovação.
- **Catálogo da venda carregava só as primeiras 200 peças**, o que faria uma loja maior perder categorias. Os testes da outra frente expuseram o problema e as duas sessões corrigiram o mesmo defeito. Um aviso de toque na variação também aparecia fora da tela em produto com 128 variações, e virou um seletor de variação com busca.
- **Migration com data anterior à de uma já em produção** (Clientes versus horário comercial): o deploy falharia. Renomeei antes de implantar.
- **Scan de segredos acusou um valor fictício de teste.** Registrei a exceção com data de revisão, em vez de desligar a regra.
- **Queda de cerca de uma hora do GitHub Actions** impediu o PR do CHANGELOG de disparar o CI. Substituí por outro PR, que passou inteiro antes do deploy.
- **No iPhone, a venda caía na busca manual.** O leitor de QR da Nova venda dependia do leitor nativo do navegador, que o Safari não entrega. Apareceu ao preparar a implantação no iPhone do cliente; escrevi o teste primeiro (o ZXing lê o QR das etiquetas do próprio app) e passei a rodar no WebKit, no CI, os 4 fluxos críticos e o leitor. O aceite final é no aparelho real, e este registro não o traz.
- **Duas frentes em paralelo quebravam o teste uma da outra.** Passei a combinar a ordem de merge, a versão pela ordem do merge e portas e worktrees separadas.

## Resultado

- Discovery em 26 a 29/10/2026 (cerca de 111 min de conversa gravada) e v1.0.0 em produção em 13/11/2026.
- v1.9.0 (24/11/2026): ondas pedidas por áudio pela loja piloto, com E2E de 135 e depois 138 cenários verdes.
- v1.10.0 (01/12/2026): 16 pedidos de um áudio entregues; produto com 128 variações.
- v1.11.0 a v1.13.0 (02/12/2026): 48 itens publicados em quatro versões (1.11.0, 1.12.0, 1.12.1 e 1.13.0), cada fecho com CHANGELOG e diário.
- v1.14.0 (09/12/2026): leitor de QR no iPhone, no dia da implantação definitiva na loja piloto.
- Cinco versões do Cloud (v1.9.0 a v1.13.0) em nove dias, de 24/11 a 02/12/2026. Isso não é prova de que a revisão sobra: é o método que mantém o merge comigo.

## Stack

React, Vite, PWA, WebAssembly (ZXing), Fastify, Zod, OpenAPI 3.1, Postgres com RLS, Mantine, Docker Swarm, Traefik, nginx, GitHub Actions, gitleaks, Semgrep, Trivy, k6, Schemathesis, Spectral, Playwright, Prometheus.
