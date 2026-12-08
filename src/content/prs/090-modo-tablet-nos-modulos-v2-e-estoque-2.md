---
numero: 90
titulo: "feat(sgi): modo tablet nos módulos v2 e Estoque 2.0"
data: "2026-11"
estado: merged
ferramentas: [ant-design, react, pwa, supabase, vitest, claude-code]
soft_skills: [traducao-entre-areas, priorizacao, aprendizado-continuo]
prova: { privada: "commits do repositório do SGI de 24 e 25/11/2026 (branch de desenvolvimento): modo tablet nos módulos v2, navegação do Estoque 2.0 por tipo e categoria e correção de migration; ref de backup criada antes do commit" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Entre 24 e 25 de novembro de 2026 apliquei as diretrizes de mobile que já usava nos meus outros apps a quatro módulos do SGI que vão ser usados em tablet: Estoque 2.0, Entrada de NF 2.0, Produção Têxtil 2.0 e Operação Têxtil 2.0. O trabalho foi planejado em 16 sessões e executado por subagentes, e só vale com o modo tablet ligado: o desktop fica igual.

O que mudou: a tela não rola inteira, só as listas por dentro; o puxar para atualizar fica bloqueado; o Voltar do Android recua um passo, fecha o modal e depois a tela, e nunca sai do app; botões de pelo menos 48 px e texto de 16 px; teclado numérico próprio com vibração; busca sem acento, feita na consulta, sem migration. Na Entrada de NF o Voltar deixou de perder a conferência em andamento. Na Estoque 2.0 entrou navegação por tipo e categoria, para saber se um item é matéria-prima, semiacabado ou produto, e ativar ou desativar produto.

Verificação na entrega: o build passa, 140 testes unitários passam nos quatro módulos e a v1 dos módulos não tem alteração. Nenhuma tela tinha sido aberta num tablet de verdade ainda, e os testes de navegador pedem um login que eu faço uma vez.

Houve um quase-erro: por eu misturar sessões do Cursor e do Claude Code no mesmo diretório, antes de commitar gravei um backup de todo o working tree numa ref local e, depois do commit, conferi que o disco era idêntico a ele. Uma migration que recria a lista de módulos permitidos teria falhado em produção por não incluir um módulo que já tinha permissão; corrigi antes de aplicar.
