---
numero: 97
titulo: "chore(harness): harness publicado em repositório aberto e onboarding /comecar"
data: "2026-11"
estado: merged
ferramentas: [claude-code, github-actions, python, node, adr]
soft_skills: [comunicacao-executiva, traducao-entre-areas, aprendizado-continuo]
prova: { publica: "https://github.com/ailowio/apps/pull/1" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

Em 26 de novembro de 2026 um amigo que quer aprender tecnologia me fez ver que o conhecimento do meu harness deveria ser compartilhado. Publiquei o harness de engenharia num repositório aberto, sem os espelhos de cursos e sem os apps irmãos, e deixei claro no README que os espelhos de curso ficam locais.

No mesmo dia criei um onboarding para quem está começando: o comando /comecar conduz uma pessoa leiga da conversa inicial, passando pela conferência e instalação do ambiente (Git, GitHub, Node, Python), até um PRD aprovado e a pasta do app criada. Fica ao lado uma central das skills mais usadas, escolhidas por uso real e não pelas cem que existem, com cada ferramenta explicada em linguagem de quem nunca programou. Em 1º de dezembro entrou o PR com a correção para reconhecer o Python instalado pelo comando py e testes do hook de início de sessão isolados, com CI.

Testei o roteiro de ponta a ponta numa cópia limpa baixada da main publicada: as verificações passaram e o /comecar abriu no Claude Code. Um dos assistentes que o guia cita eu não testei: os passos dele vêm da documentação oficial.
