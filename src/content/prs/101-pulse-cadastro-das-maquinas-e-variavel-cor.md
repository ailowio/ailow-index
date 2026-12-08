---
numero: 101
titulo: "chore(pulse): cadastro das máquinas da fábrica e variável Cor com registro de auditoria"
data: "2026-12"
estado: merged
ferramentas: [postgres, mqtt, claude-code]
soft_skills: [diagnostico-campo, decisao-documentada, honestidade-de-resultado]
prova: { privada: "histórico do repositório do Ailow Pulse de 26/11 e 01/12/2026: PRs de documentação de auditoria do cadastro manual das máquinas e do cadastro da variável Cor, com SQL executado e backup anterior" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Colocar o Pulse para valer na fábrica exigiu cadastrar as máquinas e os sensores. Em 26 de novembro de 2026 o cadastro manual das máquinas ganhou um registro de auditoria no repositório. Em 1º de dezembro cadastrei a variável Cor, com 29 cores de polipropileno e poliéster tiradas do catálogo do SGI sem as duplicadas ou ambíguas, ligada só às categorias de tear. Nenhuma máquina mudou de cor: todas seguem sem cor até alguém escolher. Fiz backup do banco antes, e o PR guarda o SQL executado.

O padrão, e não o volume, é o que vale aqui: toda alteração em produção feita fora do pipeline vira um registro com o que foi feito, quando, com qual backup e como desfazer. A conferência das medidas e dos sinais de cada máquina é feita no chão de fábrica, com o dado do broker.
