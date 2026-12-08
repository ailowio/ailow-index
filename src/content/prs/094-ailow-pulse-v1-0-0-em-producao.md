---
numero: 94
titulo: "feat(pulse): Ailow Pulse v1.0.0 em produção"
data: "2026-11"
estado: merged
ferramentas: [postgres, rls, mqtt, docker-swarm, github-actions, playwright, k6, pwa, claude-code]
soft_skills: [priorizacao, decisao-documentada, gestao-de-mudanca]
prova: { privada: "histórico do repositório do Ailow Pulse de 25 e 26/11/2026: primeiro commit do repositório novo, PRs das sessões S01 a S20 e tags v0.1.0, v0.2.0 e v1.0.0" }
status_fato: uso
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

O Ailow Pulse nasceu como um módulo de produção de teares dentro do SGI. Em 25 de novembro de 2026 decidi recriá-lo como produto próprio: mapeei o módulo antigo, escrevi a especificação com as decisões fechadas e um plano de 20 sessões, e desliguei os agendamentos do módulo no SGI, pausados e não excluídos. A partir das 15h do mesmo dia, um orquestrador executou o plano, e a v1.0.0 foi publicada às 6h do dia 26, cerca de 15 horas depois do primeiro commit do repositório novo.

O que foi entregue: banco multiempresa com RLS forçada e a camada bruta particionada; login com papéis, PIN do operador e TOTP do administrador; conector MQTT com spool; worker que calcula estados e produção por camadas com marca-d'água; planta com grade arrastável e cartões ao vivo por SSE; tela da máquina com justificativa de parada em 3 toques e calibração assistida; relatórios por período com CSV e modo TV; imagem da API, stack em Docker Swarm e deploy por SSH com token efêmero e backup; E2E no CI com stack efêmera e canário; estudo de capacidade com k6.

O deploy de produção era meu a aprovar até uma data combinada; depois dela, a execução dispara o deploy e para esperando o meu clique.
