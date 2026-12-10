---
numero: 108
titulo: "feat(cloud): implantação definitiva na loja piloto, no celular do dono e do operador"
data: "2026-12"
estado: merged
ferramentas: [docker-swarm, traefik, github-actions, pwa]
soft_skills: [gestao-de-mudanca, honestidade-de-resultado]
prova: { privada: "relato do Pedro no áudio de 10/12/2026; no repositório do Cloud, a spec de 09/12/2026 do leitor de QR no iPhone cita a implantação nessa data e o workflow Deploy foi disparado na noite de 09/12, visto aguardando a aprovação em 10/12; a conclusão do job não foi conferida" }
verificacao: confirmado
status_fato: uso
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 9 de dezembro de 2026 o Ailow Cloud foi implantado de forma definitiva na loja piloto (Marcant), no celular do dono e no do operador. É a passagem de uma série de versões testadas com o cliente para o app que a loja passa a usar no dia a dia.

No mesmo dia saiu a v1.14.0, com o leitor de QR da venda funcionando no iPhone: a spec dessa mudança diz que o primeiro cliente a usar o app no iPhone entrava em uso em 9 de dezembro e que o leitor nativo do Safari não existe, então a venda caía na busca manual. O deploy segue a regra do repositório: o workflow é disparado e para esperando a minha aprovação no ambiente de produção.

Este registro é o meu relato: no repositório vi a spec e o deploy disparado, mas não conferi a conclusão do job nem o uso nos aparelhos da loja.
