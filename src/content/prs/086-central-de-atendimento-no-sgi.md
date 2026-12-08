---
numero: 86
titulo: "feat(sgi): central de atendimento com WhatsApp e Instagram oficiais"
data: "2026-11"
estado: open
ferramentas: [chatwoot, meta-graph-api, ant-design, supabase, deno, claude-code]
soft_skills: [gestao-de-mudanca, traducao-entre-areas, priorizacao]
prova: { privada: "commits do repositório do SGI de 27/11/2026 (branch de desenvolvimento): fundação de dados, funções de banco, função de borda, tempo real por webhook, lista, conversa, painel do cliente, configurações, visão de celular e gate de segurança do Atendimento 2.0" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 27 de novembro de 2026 a central de atendimento do SGI ganhou os primeiros canais reais: perfis de Instagram da operação e um número de teste do WhatsApp, conectados pela API oficial da Meta por meio de um Chatwoot próprio na VPS. O operador responde de dentro do SGI, sem abrir o painel do Chatwoot, que fica só como motor de canal. A razão é simples: hoje a equipe trabalha em duas telas, o WhatsApp e o módulo comercial.

O módulo foi planejado em 13 sessões encadeadas e os commits delas caem entre a madrugada e a manhã de 27 de novembro: modelo de dados do CRM, funções do cockpit do cliente, função de borda com a identidade do agente, tempo real por webhook, lista de conversas, conversa com respostas prontas e envio de template quando a janela de 24 horas fecha, painel do cliente com pedidos ativos, configurações e visão de celular. O gate de qualidade e segurança da última sessão achou e corrigiu um bloqueador: URLs de anexo sem checagem de esquema.

O que falta é o aceite: criar as caixas dos outros números, rodar um período de recepção em paralelo ao WhatsApp usado hoje e só então trocar. Um bloqueio automático de segurança do ambiente de IA barrou a criação de credenciais e o deploy de uma função pública sem login; essas duas etapas ficaram para execução manual minha, de propósito.
