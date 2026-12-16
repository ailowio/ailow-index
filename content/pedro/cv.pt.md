---
nome: "Pedro Fernandes"
headline: "Gestor que desenvolve tecnologia."
localizacao: "Fortaleza-CE"
linkedin: "https://www.linkedin.com/in/pedro-fernand/"
email: "pedrovictorfer@gmail.com"
site: "https://pedro.ailow.com.br"
---

## Resumo

Entrei na Copel, a indústria gráfica e têxtil da família, em 2015, no suporte à operação; hoje sou sócio-gestor. Em out/2025 fundei a Ailow para resolver com sistemas as necessidades dessa operação, e o primeiro produto para outra empresa já está em uso numa loja piloto.

Trabalho junto de quem usa o sistema: acompanho a rotina, escrevo o código, coloco em uso e volto para conferir o que mudou. Cada item abaixo traz o problema, o que fiz e o resultado, com a prova.

## Competências

### Produto e software

Desenvolvimento de software · TypeScript · JavaScript · Node.js (Fastify) · React com Vite · Ant Design e Mantine · Tailwind, Radix e shadcn/ui · Next.js e Astro · PWA e service worker · APIs com contrato OpenAPI · Testes E2E e de carga (Playwright, k6) · CI/CD com GitHub Actions

### Dados e infraestrutura

PostgreSQL com RLS · Supabase e Edge Functions (Deno) · Linux · Docker e Docker Swarm · Servidor virtual (VPS) e Traefik · CI de segurança (gitleaks, Semgrep, Trivy)

### IoT industrial

Industrial IoT · MQTT (Mosquitto) · ESP32 e FreeRTOS · Python · Quadros de comando (NR-10 e NR-12)

### IA e automação

Soluções com IA · Agentes de IA com n8n · LLM e RAG · Consulta tipada com verificador de fonte · Eval de agentes · Automação de processos · Claude Code e Cursor com subagentes

### Processo, gestão e negócio

BPMN · Mapeamento de processos · Formação de preços · Gestão de custos · Gestão comercial · Viabilidade econômica (VPL) · Layout industrial · ERP, NF-e e conciliação bancária · Discovery e implantação junto ao cliente · Gestão ágil com OKR

## Experiência

### Fundador, Ailow, out/2025–atual

A Ailow nasceu de uma necessidade da Copel. Entre nov/2024 e 2025 a fábrica comprou uma concorrente, juntou as duas operações numa planta só e ficou mais complexa; o que eu automatizava no n8n desde fev/2025 virou empresa em 29/10/2025, com a Copel como cliente zero do SGI e do Pulse. O Ailow Cloud é o primeiro produto para outra empresa.

- **Problema:** a Copel emitia nota, cobrava e planejava a produção em ferramentas separadas, e o relatório de processos de 14/11/2025 pediu registros digitais e a produção diária num lugar só. **O que fiz:** como dono do produto, construí o SGI, o ERP da fábrica: NF-e própria pela API do Brasil NFe em Edge Functions (Deno sobre Supabase), cobrança pelo Asaas, PCP e produção têxtil, modo tablet para o chão de fábrica e a migração módulo a módulo para a v2 em Ant Design, com subagentes de IA e a minha revisão de cada tarefa antes da seguinte. **Resultado:** v1.0.0 em 31/12/2025, três semanas depois do primeiro commit; na versão 2.630.1 (27/11/2026), 99 Edge Functions, mais de 600 migrações e 12 módulos v2, com a NF-e emitida dentro do sistema. ([case](/cases/sgi-financeiro-nfe-conciliacao) · ev:sgi-v1-0-0 · ev:sgi-repositorio-v2-630 · ev:sgi-nfe-brasil-nfe)
- **Problema:** dinheiro e estoque que não podiam errar: ao marcar um recebimento, ninguém conferia se o crédito existia no banco, e o estoque rodava em três controles paralelos às vésperas de um inventário físico. **O que fiz:** antes de ligar a tela, li o extrato real do banco C6, só leitura, e vi que o valor vem sem sinal: recarga de celular e boleto pago entrariam como dinheiro recebido. Corrigi o leitor e fixei o caso em teste com extrato anonimizado. No estoque, o diagnóstico mostrou o ledger íntegro e o problema no modelo operacional, e a escrita passou a ter porta única. **Resultado:** 10 funções do banco que gravam no estoque conferidas antes de fechar o lançamento direto (24/11/2026); conferência do extrato ao marcar o recebimento, com tolerância de um dia. ([case](/cases/sgi-financeiro-nfe-conciliacao) · ev:sgi-conciliacao-c6 · ev:sgi-estoque-ledger)
- **Problema:** a produção dos teares dependia de apontamento manual, e o primeiro MVP de sensores, em oito teares, foi desmontado em 28/08/2026. **O que fiz:** recriei o Pulse como produto multiempresa: especificação com as decisões fechadas, plano de 20 sessões, Postgres com RLS forçada e planta ao vivo, sobre o broker MQTT que eu já operava. Quando o p95 dos cartões de máquina ficou em 400 a 480 ms, mudei o desenho (read model no worker e dados de saída prontos no cartão), sem mexer na meta. **Resultado:** p95 de 155 a 222 ms; v1.0.0 cerca de 15 horas depois do primeiro commit do repositório novo; 27 máquinas com sensor em 01/12/2026 e a interface pública desde 08/12/2026. ([case](/cases/pulse-iot-industrial) · ev:pulse-read-model-p95 · ev:pulse-v1-0-0 · ev:pulse-piloto-novo-fabrica)
- **Problema:** depois de dias no chão de fábrica, o gateway ESP32 passou a contar menos que a média do MVP e, com quatro ou cinco dias de operação, entrou em reinício em loop; o teste de bancada não pegou nada disso. **O que fiz:** a primeira hipótese era pulso perdido antes do gateway; a comparação entre o código anterior e o novo apontou fragilidades no próprio firmware. Revisei o código várias vezes e gravei a v1.9 nos dois gateways em 18/11/2026, no fim do expediente. **Resultado:** v1.9 em validação em campo desde 19/11/2026, e as primeiras leituras apontaram para a faixa de antes; o firmware vem da v1.0, de 03/02/2026, quando aprendi eletrônica do zero. ([case](/cases/pulse-iot-industrial) · ev:pulse-subcontagem-firmware-v1-9 · ev:pulse-firmware-v1-0)
- **Problema:** uma loja de moda íntima, a Marcant, precisava de um sistema de vendas, produtos e clientes no celular, e o dono não é técnico: os pedidos chegam por áudio, misturados entre módulos. **O que fiz:** discovery na loja (cerca de 111 minutos de conversa gravada e visita em 29/10/2026), PRD, API Fastify com contrato OpenAPI 3.1 e RLS por empresa, CI de segurança desde a primeira versão e deploy por pipeline com a minha aprovação. Cada áudio do cliente vira um plano por módulo, executado por subagentes, no máximo dois por vez, com revisão do diff antes do merge. **Resultado:** v1.0.0 em produção em 13/11/2026; cinco versões (v1.9.0 a v1.13.0) em nove dias, com 138 cenários E2E verdes no CI e 48 itens numa só rodada; implantação definitiva na loja em 09/12/2026, no celular do dono e do operador. ([case](/cases/ailow-cloud-saas) · ev:cloud-v1-0-0-producao · ev:cloud-v1-13-0-rodada-48-melhorias · ev:cloud-implantacao-loja-piloto)

### Automação e IA aplicada, Copel e Ailow, fev/2025–atual

Aprendi a programar automatizando a rotina da Copel no n8n, num servidor Linux que contratei em 17/02/2025. Desses fluxos saíram o primeiro PCP da fábrica, as automações do financeiro e os agentes de IA que uso todo dia.

- **Problema:** levar IA para a consulta dos números da fábrica sem o modelo inventar dado: um número errado no financeiro ou na produção vira uma decisão errada. **O que fiz:** o Agente SGI, dentro do ERP: o modelo não escreve SQL, consulta uma lista fechada de views por ferramentas tipadas, enxerga só o que cada usuário pode ver, e um verificador barra a resposta com número que não está nas fontes. Medi antes e depois com um eval próprio de 107 perguntas conferidas por SQL. **Resultado:** 98,1% de acerto (era 80,4%) e, nas perguntas fora do roteiro, de 46% para 100%; em produção desde 25/11/2026. ([case](/cases/agentes-ia-operacao) · ev:agente-sgi-consulta-com-fonte)
- **Problema:** a Copel não tinha PCP: o pedido nascia no Conta Azul, o ERP da época, e não chegava sozinho a quem planejava a produção. **O que fiz:** instalei o n8n na minha VPS e conectei a primeira API, a do Conta Azul, por OAuth 2.0 (20/03/2025). A cada 5 minutos o fluxo buscava os pedidos novos e criava no Asana uma tarefa por pedido e uma subtarefa por item, para o responsável do PCP. **Resultado:** o primeiro PCP da Copel, orquestrado por API, rodou em 2025 até o SGI assumir essa parte; o nome Ailow, inteligência artificial com low-code, vem dessa fase. ([case](/cases/agentes-ia-operacao) · ev:vps-servidor-proprio · ev:n8n-conta-azul-api · ev:n8n-pcp-asana)
- **Problema:** a gestão precisava dos números da produção e do financeiro no dia a dia, e o relatório dependia de alguém montá-lo. **O que fiz:** Agente de Produção no Telegram, que consulta o banco de produção dos teares; resumo diário de gestão em n8n; transcritor de áudio; e, no financeiro, aviso de Pix no grupo do comercial, comprovantes da folha e gestão de boletos. Antes deles, a LINA, agente de atendimento no WhatsApp com RAG e cerca de 14 fluxos, não teve adesão: o cliente preferiu o portal, e foi com ela que aprendi a escrever um bom prompt. **Resultado:** Agente de Produção ativo desde 22/01/2026, resumo diário desde 03/07/2026 e transcritor em uso todo dia desde 10/10/2025; a LINA foi descontinuada e a lição ficou registrada. ([case](/cases/agentes-ia-operacao) · ev:agente-producao-telegram · ev:agente-resumo-diario-n8n · ev:agente-lina-whatsapp-rag)

### Copel (indústria gráfica e têxtil, empresa da família): hoje sócio-gestor, 2015–atual

Entrei em maio de 2015, no suporte do dia a dia da fábrica. Antes de escrever código para a fábrica, eu a geri: foi a gestão que pediu o código.

- **Problema:** uma concorrente direta, do mesmo ramo têxtil, foi oferecida por um preço atrativo: uma decisão difícil de desfazer, paga com capital próprio. **O que fiz:** estudo de viabilidade econômica e financeira (25/11/2024) com a produção de cada família de máquina, todos os custos e o fluxo de caixa mensal de 2025, e um critério de aceite fixado antes: VPL maior que zero, com o que eu estudava no MBA da FGV. **Resultado:** compra em nov/2024 dos ativos, da equipe e do aluguel da operação no Eusébio; em 2025, a decisão de trazer as duas operações para a nossa planta. ([case](/cases/gestao-aquisicao-relayout) · ev:gestao-aquisicao-concorrente · ev:formacao-fgv-mba)
- **Problema:** duas operações e um aluguel pesando: tudo tinha de caber na nossa planta, e a mudança expôs uma instalação elétrica da qual quase nada se aproveitava. **O que fiz:** contratei duas consultorias do Sebraetec (Sebrae, executadas pelo SENAI com subsídio de 70%) e redesenhei a fábrica de ponta a ponta: a matéria-prima entra pelo fundo e a expedição fica na frente. A mudança de 19/07/2025 seguiu um plano em fases, e acompanhei de perto a obra elétrica com ART, da baixa tensão à malha de aterramento. **Resultado:** deslocamento do gorgurão de 110,41 m para 34,18 m e do cordão PP de 82,64 m para 42,64 m; aterramento medido em 2,46 Ω, dentro da norma; com o espaço liberado, compra de duas ponteadeiras automáticas e de um tear de 12 bocas. ([case](/cases/gestao-aquisicao-relayout) · ev:gestao-layout-deslocamento · ev:gestao-reforma-eletrica-art)
- **Problema:** com o físico organizado, faltava organizar a informação: registros por digitalizar, produção diária espalhada e máquinas sem monitoramento; e um quadro de comando antigo, com fiação sem padrão e botoeira falhando, dependia da memória do operador. **O que fiz:** levantei com a consultoria do SENAI o SIPOC da operação, os processos atuais e futuros e os POPs, e transformei a recomendação de digitalizar em projeto; na planta, reorganizei o quadro de comando em 25/05/2026, com a fiação identificada e a parada de emergência reposicionada, antes de instalar qualquer sensor. **Resultado:** relatório assinado em 14/11/2025 e primeiro commit do SGI em 11/12/2025; o quadro ficou nos princípios das NR-10 e NR-12 (sem laudo nem certificação), e a sequência segurança, quadro, sensor e dados virou o caminho do Pulse. ([case](/cases/gestao-aquisicao-relayout) · ev:gestao-processos-sebraetec · ev:gestao-nr10-nr12-quadro-de-comando)

## Formação, capacitações e idiomas

### Formação

- Administração, UFC, 2021.
- MBA em Gestão Empresarial, FGV, fev/2024–abr/2025. Usei no estudo de viabilidade da compra de uma concorrente, com VPL maior que zero como critério.
- FullCycle 4.0, Geração Tech: Projeto Final (Ailow Cloud) entregue em 16/11/2026.

### Certificados

- Formação FullCycle - Engenharia de Software, Geração Tech, nov/2026.
- Mapeamento de Processos e Automação Inteligente, IEL - Instituto Euvaldo Lodi, set/2026.
- Custos e Formação de Preços, IEL - Instituto Euvaldo Lodi, jul/2026.
- Desenvolvimento de Times Comerciais, IEL - Instituto Euvaldo Lodi (IEL/CE), jun/2026.
- Gestão Financeira para Gráficas - Finanças Estratégicas, Sebrae, jul/2025.
- Gestão Ágil com OKR, Sistema FIEC, dez/2025.
- Feira do Empreendedor e Siará Tech Summit 2025, Sebrae, out/2025.
- Workshop NR-1 - Riscos Psicossociais, Sistema FIEC, ago/2025.
- A Aplicação da Inteligência Artificial para Agilidade nas Gráficas, Sistema FIEC (IEL-CE), jul/2025.
- Inteligência Artificial Aplicada aos Negócios, Fundação Getulio Vargas, mai/2025.

Prova: [certificados no LinkedIn](https://www.linkedin.com/in/pedro-fernand/details/certifications/).

### Mídia e palestras

- Homenagem à Copel no Sebrae Comunica 2026, eixo Reconhecimentos do Território (10/12/2026); representei a empresa no palco.
- Palestra no Sindigráfica-CE (29/04/2026); entrevista na TV Verdes Mares (12/02/2026); reportagem na TV Cidade Record (03/10/2025); programa Experiências Inspiradoras, da UFC (05/09/2025).

### Idiomas

- Inglês: intermediário-avançado.
