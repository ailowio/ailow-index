---
numero: 118
titulo: "docs(harness): hooks de guarda, lições registradas e verificação automática do harness"
data: "2026-12"
estado: merged
ferramentas: [claude-code, github-actions, node, adr, mcp]
soft_skills: [aprendizado-continuo, decisao-documentada, honestidade-de-resultado]
prova: { publica: "https://github.com/ailowio/apps" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

O harness de engenharia que uso com a IA (#74 e #97) não é só texto: ele tem mecanismos que rodam. Li em 10/12/2026 a cópia de trabalho e o repositório aberto.

O que existe: 15 práticas com regras de ID, 8 checklists (nova feature, PR, release, incidente, auditoria, sessão com IA, novo app e aprendizado) e templates de ADR, PR, runbook, SLO e CI. O arquivo de configuração do Claude Code que o harness distribui traz três hooks: um que injeta o contexto no início da sessão, um que bloqueia a leitura de arquivos `.env` por qualquer ferramenta e um que lembra de registrar o aprendizado quando eu corrijo a IA. Um script de verificação (`check-harness`) confere o harness, e um fluxo do GitHub Actions o roda a cada mudança.

O motor é o registro de lições: quando algo falha ou quase falha, a lição vira um arquivo próprio e, de preferência, um mecanismo (teste, gate ou hook) e não só uma regra escrita. A cópia de trabalho tem mais de 60 lições; as que a IA precisa seguir ficam num arquivo de no máximo 25 itens carregado em toda sessão. Em 10/12/2026 esse arquivo tinha 23.

O repositório aberto tem a versão publicada em 26/11/2026; a cópia de trabalho está à frente dele, então os números acima podem não bater com o que está no GitHub.
