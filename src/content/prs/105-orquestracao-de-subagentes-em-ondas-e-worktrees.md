---
numero: 105
titulo: "chore(ia): orquestração de subagentes em ondas, com worktrees e deploy sob aprovação"
data: "2026-12"
estado: merged
ferramentas: [claude-code, cursor, github-actions]
soft_skills: [priorizacao, decisao-documentada, honestidade-de-resultado, aprendizado-continuo]
prova: { privada: "histórico do repositório do Ailow Cloud de 24/11 a 02/12/2026: dezenas de PRs de branches curtas por módulo (feat/geral-*, feat/produtos-*, feat/vendas-*), mergeadas com CI verde e fechadas por tags v1.9.0 a v1.13.0" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

Entre 24 de novembro e 2 de dezembro de 2026 usei o mesmo método em nove dias para entregar cinco versões do Ailow Cloud: eu gravo um áudio com os pedidos, a IA o organiza num plano por módulo ou por onda, e uma sessão orquestradora dispara um subagente por tarefa, com no máximo dois por vez e um módulo de cada vez, para não misturar código. Cada tarefa vira um branch curto e um PR, com CI verde e revisão do diff pelo orquestrador antes do merge.

O que aprendi aplicando: (1) duas frentes em paralelo precisam de acordo explícito de ordem de merge, de versão pela ordem do merge e de portas e worktrees separadas, ou os testes de uma quebram na outra; (2) o plano guarda um estado de retomada e um diário curtos, para uma sessão nova abrir sem reler tudo; (3) deploy é decisão minha: o orquestrador dispara, mas o clique de aprovação é meu, e a única exceção, em 1º de dezembro, foi autorizada por mim e registrada na própria aprovação; (4) um fluxo de revisão por leitura não substitui o teste, e vários bugs só apareceram no CI ou nos testes da outra frente.

Não é prova de velocidade nem de que dispensa revisão. É a forma como eu divido o trabalho para continuar sendo quem decide e responde pelo merge.
