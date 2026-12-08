---
numero: 91
titulo: "feat(ia): Agente SGI, chat de consulta com número sempre com fonte"
data: "2026-11"
estado: merged
ferramentas: [openai, supabase, deno, postgres, pwa, claude-code]
soft_skills: [decisao-documentada, honestidade-de-resultado, aprendizado-continuo]
prova: { privada: "commits do repositório do SGI de 25 e 26/11/2026 (branch de desenvolvimento): módulo Agente SGI com consumo e PWA e a versão com a rodada de precisão" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 25 de novembro de 2026 o SGI ganhou o Agente SGI: um chat só de leitura que responde com dados vivos do Postgres, sem inventar SQL e sem alterar nada. A tela manda a pergunta e o login para uma função de borda, que monta o contexto, chama o modelo da OpenAI com ferramentas de consulta e grava a conversa. Há aba de integrações para cadastrar e testar a chave, consumo por usuário e instalação como PWA.

No dia seguinte fiz uma rodada de precisão guiada pelo curso de IA generativa que tenho no harness. Os números passaram a vir de funções do banco que conferem com as telas do financeiro e do painel; um verificador barra resposta com número que não está nas fontes; perguntas que ninguém previu passam por uma consulta tipada montada pelo servidor sobre uma lista fechada de views, e o modelo não escreve SQL. O agente enxerga só o que cada usuário pode ver, mostra os passos enquanto trabalha, lista as fontes, tem botão de parar, feedback com correção e memória por usuário e da empresa com cartão de confirmação.

A rodada foi medida com um conjunto próprio de 107 perguntas, antes e depois, com o número certo conferido por SQL: o acerto foi de 80,4% para 98,1%, e nas perguntas fora do roteiro, de 46% para 100%. O agente está em produção.
