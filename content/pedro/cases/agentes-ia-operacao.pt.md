---
titulo: "Agentes de IA em operação"
cliente: "Copel (indústria gráfica e têxtil)"
periodo: "mai/2025 a dez/2026"
status: "producao"
stack: ["n8n", "Telegram", "Supabase", "Deno", "OpenAI", "Postgres", "Evolution API", "Chatwoot", "RAG", "Python", "XGBoost", "Claude Code", "Cursor", "GitHub Actions"]
evidencias: ["agente-producao-telegram", "agente-resumo-diario-n8n", "agente-lina-whatsapp-rag", "agentes-administrativos-pcp-n8n", "agente-cotacionista-xgboost", "agente-sgi-consulta-com-fonte", "agentes-harness-publico", "agentes-orquestracao-subagentes"]
familias: ["A", "D"]
resumo: "Agentes em n8n ativos desde 22/01/2026 (Telegram) e 03/07/2026 (resumo diário), e o Agente SGI: consulta somente leitura em que número só sai com fonte. O eval do Agente SGI ainda não foi conferido."
---

**Em uma linha:** agentes de IA que trabalham na rotina de uma fábrica, e não em demonstração: o Agente de Produção no Telegram está ativo desde 22/01/2026, o resumo diário de gestão desde 03/07/2026, e o Agente SGI responde com dados do banco, sem inventar SQL e sem alterar nada.

## Contexto

A frente de IA da Copel (indústria gráfica e têxtil) começou em 2025 com automações em n8n e cresceu para agentes que consultam o banco de produção e o ERP. Trabalho com Claude Code e Cursor no desenvolvimento e com subagentes que revisam e executam tarefas, sempre com o merge e a decisão comigo.

## Problema

Responder perguntas de produção e de gestão onde a equipe já está (Telegram, WhatsApp, o próprio SGI), sem que a resposta traga número inventado. O risco de um agente de dados não é errar a sintaxe: é entregar um número plausível e falso.

## Restrições

- Somente leitura: o agente nunca altera o banco.
- Cada usuário enxerga só o que a sua permissão permite.
- Número só com fonte rastreável.
- Os registros que tenho cobrem a construção e o estado dos agentes, não o volume de uso (nada de "milhares de consultas" sem dado).

## Decisões e trade-offs

- **n8n para agentes de rotina.** O Agente de Produção consulta o banco de produção e responde no Telegram (22/01/2026); o resumo diário de gestão sai de um endpoint servido por fluxo (03/07/2026); um conjunto de agentes administrativos e de PCP foi criado entre 08/09 e 07/11/2025.- **Agente SGI com arquitetura própria (25/11/2026).** A tela envia a pergunta e o login a uma função de borda, que monta o contexto, chama o modelo da OpenAI com ferramentas de consulta e grava a conversa. O modelo não escreve SQL: perguntas imprevistas passam por uma consulta tipada, montada pelo servidor sobre uma lista fechada de views. Os números vêm de funções do banco que conferem com as telas do financeiro e do painel, e um verificador barra resposta com número que não está nas fontes.
- **Transparência no uso:** o agente mostra os passos enquanto trabalha, lista as fontes, tem botão de parar, coleta feedback com correção e guarda memória por usuário e da empresa, com cartão de confirmação.
- **Consumo por usuário** e cadastro e teste da chave em uma aba de integrações.
- **Troca de modelo e independência do fornecedor:** {{PREENCHER: como o Agente SGI troca de modelo ou fornecedor (o feed #91 só cita a OpenAI e a aba de chave)}}
- **Custo por consulta e plano B se o fornecedor sair do ar:** {{PREENCHER: custo por consulta e plano B do Agente SGI (o feed #91 registra o consumo por usuário, sem valores)}}
- **Código gerado por IA entra revisado.** Um orquestrador dispara um subagente por tarefa, com no máximo dois por vez, e eu reviso o diff antes do merge. Publiquei o harness que uso (regras, checklists, templates e o comando /comecar de onboarding) em repositório aberto em 26/11/2026.

## Arquitetura

Dois padrões. Agentes de rotina: fluxo n8n, gatilho (Telegram, WhatsApp, agenda), consulta ao Postgres/Supabase, resposta. Agente SGI: PWA, função de borda em Deno, ferramentas de consulta sobre views fechadas, verificador de números, registro da conversa e do consumo, tudo respeitando a permissão do usuário. A LINA (2025) usou RAG alimentado por arquivos do Google Drive, com especialistas e ferramentas separadas: cotação, conversão de itens, notificação de venda, envio de tabela de preços e transferência para uma pessoa.

## O que quebrou e como corrigi

- **Plano de código com uma corrida de estado** (no módulo de conciliação do SGI): a revisão de cada tarefa do subagente pegou antes de a tarefa seguinte começar.
- **Revisão por leitura não substitui o teste.** Em nove dias de entregas orquestradas (24/11 a 02/12/2026), vários bugs só apareceram no CI ou nos testes da outra frente. Cada PR só entra com CI verde, e frentes paralelas têm ordem de merge combinada de antemão.
- **Eval do Agente SGI.** A rodada de precisão foi medida com um conjunto próprio de perguntas, antes e depois, mas não afirmo o resultado até conferir o eval: {{PREENCHER: resultado do eval do Agente SGI antes e depois da rodada de precisão (o feed #91 diz que os números entram quando o eval for conferido)}}
- **Cotacionista de embalagem (XGBoost, 03/2026):** é protótipo, sem afirmação de uso em produção. Erro do modelo: {{PREENCHER: erro do modelo no relatório de benchmark (o feed #39 cita o benchmark, não o número)}}

## Resultado

- Agente de Produção no Telegram em produção desde 22/01/2026; volume de consultas: {{PREENCHER: volume de consultas por semana (o feed #33 registra só a criação e que o fluxo segue ativo)}}
- Resumo diário de gestão ativo desde 03/07/2026; entrega: {{PREENCHER: dias seguidos de entrega ou quem lê o resumo (o feed #54 registra só a criação e que o fluxo segue ativo)}}
- LINA: cerca de 14 fluxos criados de 21/05 a 26/06/2025 (construção; o registro não traz volume de atendimento).
- Agente SGI em validação: o que afirmo é o desenho, não o resultado.
- Harness de engenharia aberto desde 26/11/2026; adoção: {{PREENCHER: adoção do repositório aberto (o feed #97 não traz número)}}

## Stack

n8n, Telegram, Supabase, Postgres, Deno (Edge Functions), OpenAI (LLM com ferramentas de consulta), RAG (LINA), Evolution API, Chatwoot, Python e XGBoost (cotacionista), Claude Code, Cursor, GitHub Actions.
