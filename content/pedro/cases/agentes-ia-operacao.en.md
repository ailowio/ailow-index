---
titulo: "n8n: from my first server to Copel’s first PCP and to AI agents"
cliente: "Copel (printing and textile manufacturer)"
periodo: "Feb 2025 to Dec 2026"
status: "producao"
stack: ["Linux VPS", "n8n", "HTTP and webhooks", "JSON", "OAuth 2.0", "Conta Azul API", "Asana", "Evolution API", "Supabase", "Telegram", "OpenAI", "RAG", "Deno", "Postgres"]
evidencias: ["vps-servidor-proprio", "n8n-conta-azul-api", "n8n-pcp-asana", "n8n-transcritor-audio", "agente-lina-whatsapp-rag", "agentes-administrativos-pcp-n8n", "agente-producao-telegram", "agente-resumo-diario-n8n", "agente-sgi-consulta-com-fonte", "agentes-harness-publico", "agentes-orquestracao-subagentes"]
familias: ["D", "A"]
formato: "fluxo"
resumo: "On Feb 17, 2025 I rented a VPS and installed n8n. Then came HTTP, webhooks, the Conta Azul API, Copel’s first production plan in Asana and the AI agents: LINA, which did not stick, and the ones still in use."
etapas:
  - quando: "Feb 17, 2025"
    titulo: "A server of my own"
    texto: "An Ubuntu VPS running n8n, Evolution API and Supabase."
    categoria: "gatilho"
    capitulo: 1
  - quando: "Feb 2025"
    titulo: "First n8n flow"
    texto: "A fundamentals course and programming logic drawn as blocks."
    categoria: "codigo"
    capitulo: 2
  - quando: "2025"
    titulo: "HTTP Request and webhook"
    texto: "Sending data out to the world and receiving data from it, as JSON."
    categoria: "http"
    capitulo: 3
  - quando: "Mar 20, 2025"
    titulo: "First API: Conta Azul"
    texto: "OAuth 2.0 set up by hand, before I understood the authorization flow."
    categoria: "http"
    capitulo: 4
  - quando: "May–Jun 2025"
    titulo: "LINA on WhatsApp"
    texto: "A customer service agent with a knowledge base. It did not stick."
    categoria: "ia"
    capitulo: 7
    estado: "desligado"
  - quando: "2025"
    titulo: "The first PCP, in Asana"
    texto: "Every 5 minutes, a new order becomes a task and each item a subtask."
    categoria: "banco"
    capitulo: 5
    estado: "substituido"
  - quando: "2025"
    titulo: "Pix by e-mail, alert on WhatsApp"
    texto: "An improvised, real-time statement for the sales group."
    categoria: "mensagem"
    capitulo: 6
  - quando: "Oct 10, 2025"
    titulo: "Audio transcriber"
    texto: "I send the audio and get the text back. I use it every day."
    categoria: "mensagem"
    capitulo: 6
    estado: "ativo"
  - quando: "Jan 22, 2026"
    titulo: "Production Agent"
    texto: "A question on Telegram, an answer drawn from the looms’ production database."
    categoria: "ia"
    capitulo: 8
    estado: "ativo"
  - quando: "Jul 3, 2026"
    titulo: "Daily management summary"
    texto: "The management report arrives every day, with nobody putting it together."
    categoria: "espera"
    capitulo: 6
    estado: "ativo"
  - quando: "Nov 25, 2026"
    titulo: "SGI Agent"
    texto: "Inside the system, no Evolution API: a number only comes out with a source."
    categoria: "ia"
    capitulo: 8
    estado: "ativo"
fluxos: ["pcp-no-asana", "lina-atendimento-whatsapp", "transcritor-de-audio", "agente-producao-teares", "gateway-producao-teares"]
documento:
  src: "/documentos/vps-boas-vindas-2025-02-17.webp"
  largura: 525
  altura: 202
  alt: "Screenshot of the provider’s welcome e-mail, in Portuguese: “Use your new VPS right now”, a server created with Ubuntu 20.04, and a “Connect” button."
  legenda: "The welcome e-mail of my first VPS. It was rented on Feb 17, 2025 (date of the payment e-mail, private proof of journal entry #1)."
---

**In one line:** this is where I learned to program. A VPS rented on Feb 17, 2025 and the n8n I installed on it taught me, in visual blocks, what a flow, an HTTP request, a webhook and a JSON are. With that I built Copel’s first production plan (PCP) in Asana and got to AI agents.

The nodes below are the story, in order. Tap one to jump to its chapter. At the end of the page, the real flows are open to explore.

## February 2025: a server and a video feed

AI agents were everywhere, and YouTube did the rest: one video pulled the next, and my feed started showing nothing else. On Feb 17, 2025 I rented my first VPS, at Hostinger, running Ubuntu. It was my first contact with Linux.

I installed what the tutorials showed: n8n, Evolution API (for WhatsApp) and Supabase, my first contact with a database, still very early on. The Orion Setup installer also brought MinIO and Chatwoot. That same month I took the n8n fundamentals course.

## n8n: programming logic, drawn

I started playing with n8n with no expectations and no direction. That is where I understood programming logic: what a flow is, how one step hands data to the next, how a condition splits the path. Visual, low-code programming.

My company’s name comes from there: **Ailow**, artificial intelligence with low-code. I searched, nobody was using the name, and I filed for the trademark at INPI, Brazil’s trademark office. The application is waiting for the merit examination.

Subscribing to ChatGPT Plus at the same time was a turning point: I had someone to ask at any hour, with no limit holding me back, and that is what let me learn fast.

## HTTP Request and webhook: the world in and out

When I found the HTTP Request node, I understood that n8n could talk to any system. My horizons exploded. Then came the webhook, the opposite path: making the world’s information reach n8n.

With both, I could bring data in, shape it however I wanted and send it out. That forced me to learn syntax, to build and read JSON, and to study how APIs work.

## The first API: Conta Azul over OAuth 2.0

The first API I managed to connect to was Conta Azul, the company’s ERP, over OAuth 2.0. The first flow dates from Mar 20, 2025. I did everything by hand, without yet understanding how the authorization flow worked: I only knew that, in the end, n8n received the orders.

That connection became the base for what came next. The integration in code, inside the SGI, only arrived in 2026.

## Copel’s first PCP, in Asana

As a first production management model, I joined Conta Azul to Asana, which already had ready-made nodes in n8n. Every 5 minutes the flow checked Conta Azul for new orders. When there was one, the order became an Asana task, each item became a subtask, and the task reached the person in charge of production planning and control (PCP).

Everything the sales team entered in Conta Azul showed up for the PCP on its own. That was our first PCP, orchestrated by n8n over APIs. Later the SGI took over that part, with the Textile Sales and Printing modules.

By my account, it ran in 2025. The flows that remain in n8n, the Conta Azul query and the Asana launch, date from Jan 8, 2026. In the version in the lab below, an AI reads the order and returns the right fields before it is launched. [Open the PCP flow in the lab.](#fluxo-pcp-no-asana)

## The automations that stayed in the routine

With the basics down, automations spread through the routine:

- **Pix by e-mail, alert on WhatsApp.** Whenever an e-mail confirming a received Pix payment arrived, the flow posted a message in the sales group: an improvised statement, in real time.
- **Payroll receipts** sent by a flow (Aug 27, 2025) and **bank slip management** for finance (Oct 17, 2025).
- **Audio transcriber** (Oct 10, 2025). I record an idea, get the text and paste it into an AI. I still use it, including for the account behind this case. [Open the transcriber in the lab.](#fluxo-transcritor-de-audio)
- **Daily management summary** (Jul 3, 2026). The management report arrives every day, with nobody putting it together.

## LINA: the agent that did not stick

LINA was my first customer service agent, on WhatsApp, between May and June 2025: about 14 flows, a knowledge base (RAG) fed by Google Drive files, and separate specialists for quotes, item conversion, price lists and handing over to a person. [Open LINA in the lab.](#fluxo-lina-atendimento-whatsapp)

It got no traction. Our customers preferred the customer portal, where they see their orders and place a new one when needed. And I did not yet have the experience to make an agent that size work. The project was discontinued, but it is where I learned to write a good prompt and got to know n8n in depth.

Between September and November 2025 came smaller agents, for administration and for the PCP, created from Sep 8 to Nov 7, 2025.

## The agents that stayed

- **Production Agent** (Jan 22, 2026, active). I ask on Telegram and an AI queries the looms’ production database to answer. [Open it in the lab.](#fluxo-agente-producao-teares)
- **SGI Agent** (Nov 25, 2026). It is the agent online today, inside our platform. It does not depend on Evolution API and answers from our database: the model does not write SQL, it queries a closed list of views, and a checker blocks any answer with a number that is not in the sources. On our own 107-question eval, accuracy went from 80.4% to 98.1%.

A customer service bot for Copel is planned, but only when demand calls for it. Today it does not.

## What this path left me

I have worked with Linux, VPSs and n8n since February 2025. In a few months I will close two years of n8n, and it is still in use every day.

n8n gave me the base for the rest: understanding flows, APIs and JSON made it possible to move on to code, with Claude Code and Cursor, and to orchestrate subagents with my own review before each merge. The engineering harness I use has been open since Nov 26, 2026.

What I take from it: starting with visuals made me understand what code does before writing code; an agent with no traction teaches as much as one that works; and the best flow is the one someone uses every day.
