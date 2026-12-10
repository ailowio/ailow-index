---
numero: 119
titulo: "feat(site): pedro.ailow.com.br instalável como app, com service worker só da casca"
data: "2026-12"
estado: merged
ferramentas: [pwa, astro, nginx, playwright, vitest]
soft_skills: [diagnostico-campo, honestidade-de-resultado]
prova: { publica: "https://github.com/ailowio/ailow-index/pull/58" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

Em 10 de dezembro de 2026 o meu site pessoal ganhou o modo de app: manifesto com ícones de 192 e 512 px (e um maskable), abertura em tela cheia e um service worker que guarda só a casca. Páginas vão pela rede primeiro; estilos e ícones saem do cache. Vídeo, legenda, PDF e pedido com Range nunca passam por ele.

Dois incômodos que eu tinha visto no celular viraram correção com teste. O Voltar às vezes saía do app: não havia manifesto (o que estava na tela inicial era um atalho do navegador) e, instalado, a primeira página do histórico fechava o app; agora, no modo instalado, o Voltar fica dentro dele, e numa aba comum continua saindo normalmente. O fundo branco ao abrir também acabou: o fundo escuro do tema é pintado antes do CSS chegar, e a cor da barra do sistema acompanha o tema escolhido.

Os testes executam o service worker num contexto falso e provam que vídeo e legenda não passam por ele, varrem todos os links do build (nada interno abre fora do app) e medem no navegador o Voltar nos dois modos. O código está no PR da rodada 3 do site.
