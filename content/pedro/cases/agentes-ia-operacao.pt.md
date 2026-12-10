---
titulo: "n8n: do primeiro servidor ao primeiro PCP e aos agentes de IA"
cliente: "Copel (indústria gráfica e têxtil)"
periodo: "fev/2025 a dez/2026"
status: "producao"
stack: ["VPS Linux", "n8n", "HTTP e webhooks", "JSON", "OAuth 2.0", "Conta Azul API", "Asana", "Evolution API", "Supabase", "Telegram", "OpenAI", "RAG", "Deno", "Postgres"]
evidencias: ["vps-servidor-proprio", "n8n-conta-azul-api", "n8n-pcp-asana", "n8n-transcritor-audio", "agente-lina-whatsapp-rag", "agentes-administrativos-pcp-n8n", "agente-producao-telegram", "agente-resumo-diario-n8n", "agente-sgi-consulta-com-fonte", "agentes-harness-publico", "agentes-orquestracao-subagentes"]
familias: ["D", "A"]
formato: "fluxo"
resumo: "Em 17/02/2025 contratei uma VPS e instalei o n8n. Dali vieram HTTP, webhook, a API do Conta Azul, o primeiro PCP da Copel no Asana e os agentes de IA: a LINA, que não pegou, e os que seguem em uso."
etapas:
  - quando: "17/02/2025"
    titulo: "Servidor próprio"
    texto: "Uma VPS com Ubuntu, e nela o n8n, a Evolution API e o Supabase."
    categoria: "gatilho"
    capitulo: 1
  - quando: "fev/2025"
    titulo: "Primeiro fluxo no n8n"
    texto: "Curso de fundamentos e a lógica de programação desenhada em blocos."
    categoria: "codigo"
    capitulo: 2
  - quando: "2025"
    titulo: "HTTP Request e webhook"
    texto: "Mandar dados para o mundo e receber dados dele, em JSON."
    categoria: "http"
    capitulo: 3
  - quando: "20/03/2025"
    titulo: "Primeira API: Conta Azul"
    texto: "OAuth 2.0 configurado à mão, antes de entender o fluxo de autorização."
    categoria: "http"
    capitulo: 4
  - quando: "mai–jun/2025"
    titulo: "LINA no WhatsApp"
    texto: "Agente de atendimento com base de conhecimento. Não pegou."
    categoria: "ia"
    capitulo: 7
    estado: "desligado"
  - quando: "2025"
    titulo: "O primeiro PCP, no Asana"
    texto: "A cada 5 minutos, pedido novo vira tarefa e cada item vira subtarefa."
    categoria: "banco"
    capitulo: 5
    estado: "substituido"
  - quando: "2025"
    titulo: "Pix no e-mail, aviso no WhatsApp"
    texto: "Um extrato improvisado, na hora, para o grupo do comercial."
    categoria: "mensagem"
    capitulo: 6
  - quando: "10/10/2025"
    titulo: "Transcritor de áudio"
    texto: "Mando o áudio e recebo o texto. Uso todo dia."
    categoria: "mensagem"
    capitulo: 6
    estado: "ativo"
  - quando: "22/01/2026"
    titulo: "Agente de Produção"
    texto: "Pergunta no Telegram, resposta tirada do banco de produção dos teares."
    categoria: "ia"
    capitulo: 8
    estado: "ativo"
  - quando: "03/07/2026"
    titulo: "Resumo diário de gestão"
    texto: "O relatório de gestão chega todo dia, sem ninguém montar."
    categoria: "espera"
    capitulo: 6
    estado: "ativo"
  - quando: "25/11/2026"
    titulo: "Agente SGI"
    texto: "Dentro do sistema, sem Evolution API: número só sai com fonte."
    categoria: "ia"
    capitulo: 8
    estado: "ativo"
fluxos: ["pcp-no-asana", "lina-atendimento-whatsapp", "transcritor-de-audio", "agente-producao-teares", "gateway-producao-teares"]
documento:
  src: "/documentos/vps-boas-vindas-2025-02-17.webp"
  largura: 525
  altura: 202
  alt: "Print do e-mail de boas-vindas do provedor: “Utilize seu novo VPS agora mesmo”, servidor criado com Ubuntu 20.04, e o botão “Conecte-se”."
  legenda: "O e-mail de boas-vindas da minha primeira VPS. A contratação é de 17/02/2025 (data do e-mail de pagamento, prova privada da entrada #1 do diário)."
---

**Em uma linha:** foi aqui que eu aprendi a programar. Uma VPS contratada em 17/02/2025 e o n8n instalado nela me ensinaram, em blocos visuais, o que é um fluxo, uma requisição HTTP, um webhook e um JSON. Com isso fiz o primeiro PCP da Copel no Asana e cheguei aos agentes de IA.

Os nós abaixo são a história, em ordem. Toque em um para ir ao capítulo. No fim da página, os fluxos de verdade ficam abertos para explorar.

## Fevereiro de 2025: um servidor e um feed de vídeos

Agentes de IA estavam em alta, e o YouTube fez o resto: um vídeo puxava outro, e o feed passou a me mostrar só isso. Em 17/02/2025 contratei a minha primeira VPS, na Hostinger, com Ubuntu. Foi o meu primeiro contato com Linux.

Instalei o que os tutoriais mostravam: o n8n, a Evolution API (para o WhatsApp) e o Supabase, que foi o meu primeiro contato com um banco de dados, ainda bem embrionário. Pelo instalador Orion Setup vieram também o MinIO e o Chatwoot. No mesmo mês fiz o curso de fundamentos de n8n.

## n8n: lógica de programação desenhada

Comecei a mexer no n8n sem expectativa e sem direção. Foi ali que entendi lógica de programação: o que é um fluxo, como um passo entrega o dado ao seguinte, como uma condição divide o caminho. Programação visual, em low-code.

O nome da minha empresa vem daí: **Ailow**, inteligência artificial com low-code. Pesquisei, ninguém usava o nome, e pedi o registro da marca no INPI. O pedido está aguardando o exame de mérito.

A assinatura do ChatGPT Plus, na mesma época, foi um divisor de águas: eu tinha a quem perguntar a qualquer hora, sem limite que me travasse, e foi isso que me deixou aprender rápido.

## HTTP Request e webhook: o mundo entra e sai

Quando descobri o nó de HTTP Request, entendi que o n8n podia falar com qualquer sistema. Os horizontes explodiram. Depois veio o webhook, o caminho inverso: fazer as informações do mundo chegarem ao n8n.

Com os dois eu passei a fazer o dado entrar, mexer nele como eu quisesse e mandar para fora. Isso me obrigou a aprender sintaxe, a montar e ler JSON e a estudar como funcionam as APIs.

## A primeira API: Conta Azul por OAuth 2.0

A primeira API em que consegui me conectar foi a do Conta Azul, o ERP da empresa, por OAuth 2.0. O primeiro fluxo é de 20/03/2025. Fiz tudo à mão, sem entender ainda como o fluxo de autorização funcionava: só sabia que, no fim, o n8n recebia os pedidos.

Essa conexão virou a base do que veio depois. A integração por código, já no SGI, só chegou em 2026.

## O primeiro PCP da Copel, no Asana

Como primeiro modelo de gestão da produção, juntei o Conta Azul ao Asana, que já tinha os nós prontos no n8n. A cada 5 minutos o fluxo consultava o Conta Azul atrás de pedidos novos. Quando havia, o pedido virava uma tarefa no Asana, cada item virava uma subtarefa, e a tarefa chegava para o responsável do planejamento e controle da produção (PCP).

Tudo que o comercial lançava no Conta Azul aparecia sozinho para o PCP. Esse foi o nosso primeiro PCP, orquestrado pelo n8n por API. Depois o SGI assumiu essa parte, com os módulos Comercial Têxtil e Gráfico.

Pelo meu relato, ele rodou em 2025. Os fluxos que ficaram no n8n, o de consulta ao Conta Azul e o de lançamento no Asana, são de 08/01/2026. Na versão que está no laboratório abaixo, uma IA lê o pedido e devolve os campos certos antes do lançamento. [Abra o fluxo do PCP no laboratório.](#fluxo-pcp-no-asana)

## As automações que ficaram na rotina

Com o básico dominado, as automações se espalharam pela rotina:

- **Pix no e-mail, aviso no WhatsApp.** Sempre que chegava o e-mail confirmando um Pix recebido, o fluxo mandava uma mensagem no grupo do comercial: um extrato improvisado, na hora.
- **Comprovantes da folha** enviados por fluxo (27/08/2025) e **gestão de boletos** do financeiro (17/10/2025).
- **Transcritor de áudio** (10/10/2025). Gravo uma ideia, recebo o texto e colo numa IA. Uso até hoje, inclusive para o relato que deu origem a este case. [Abra o transcritor no laboratório.](#fluxo-transcritor-de-audio)
- **Resumo diário de gestão** (03/07/2026). O relatório de gestão chega todo dia, sem ninguém montar.

## LINA: o agente que não pegou

A LINA foi a minha primeira agente de atendimento, no WhatsApp, entre maio e junho de 2025: cerca de 14 fluxos, uma base de conhecimento (RAG) alimentada por arquivos do Google Drive e especialistas separados para cotação, conversão de itens, tabela de preços e transferência para uma pessoa. [Abra a LINA no laboratório.](#fluxo-lina-atendimento-whatsapp)

Ela não teve adesão. O nosso público preferiu o portal do cliente, onde vê os pedidos e faz um novo quando precisa. E eu ainda não tinha experiência para fazer um agente desse tamanho dar certo. O projeto foi descontinuado, mas foi com ele que eu aprendi a escrever um bom prompt e conheci o n8n a fundo.

Entre setembro e novembro de 2025 vieram agentes menores, para o administrativo e para o PCP, criados de 08/09 a 07/11/2025.

## Os agentes que ficaram

- **Agente de Produção** (22/01/2026, ativo). Pergunto pelo Telegram e uma IA consulta o banco de produção dos teares para responder. [Abra no laboratório.](#fluxo-agente-producao-teares)
- **Agente SGI** (25/11/2026). É o agente que está online hoje, dentro da nossa plataforma. Não depende de Evolution API e responde com o nosso banco de dados: o modelo não escreve SQL, consulta uma lista fechada de views, e um verificador barra resposta com número que não está nas fontes. No eval próprio de 107 perguntas, o acerto foi de 80,4% para 98,1%.

Um bot de atendimento para a Copel está previsto, mas só quando a demanda pedir. Hoje ainda não pede.

## O que esse caminho deixou

Trabalho com Linux, VPS e n8n desde fevereiro de 2025. Daqui a alguns meses fecho dois anos de n8n, e ele segue em uso todo dia.

O n8n me deu a base para o resto: entender fluxo, API e JSON tornou possível passar para o código, com Claude Code e Cursor, e orquestrar subagentes com revisão minha antes de cada merge. O harness de engenharia que uso está aberto desde 26/11/2026.

O que eu levo: começar pelo visual me fez entender o que o código faz antes de escrever código; um agente sem adesão ensina tanto quanto um que dá certo; e o melhor fluxo é o que alguém usa todo dia.
