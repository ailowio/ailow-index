---
numero: 126
titulo: "fix(site): fluxos do n8n abrem inteiros na tela, com o seletor colado ao quadro"
data: "2026-12"
estado: merged
ferramentas: [astro, playwright]
soft_skills: [diagnostico-campo, comunicacao-executiva]
prova: { publica: "https://github.com/ailowio/ailow-index/pull/58" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

No case dos agentes, os fluxos reais do n8n não cabiam no quadro, sobretudo os grandes. A causa: a casca do site tem uma classe com o mesmo nome do quadro do desenho, e o desenho ficava com a largura original (até 8.596 px), com as pontas fora da tela. Medido antes, em 1280 px, o primeiro nó do fluxo de PCP começava 1.020 px à direita da borda do quadro.

Agora o fluxo abre inteiro, ajustado à tela, ao carregar, ao trocar de fluxo e ao girar o celular, só com CSS (funciona sem JavaScript). O traço não encolhe com o zoom, então o formato da LINA, com 70 nós, se lê mesmo em 360 px. O seletor dos fluxos ficou colado ao quadro, numa moldura só, a 8 px do desenho, e os controles foram para baixo, como no editor do n8n. O mesmo componente abre os fluxos no site da Ailow, que ganhou o mesmo ajuste.

O teste no navegador mede a caixa de todos os nós dentro do quadro nos 5 fluxos, em 360 e 1280 px, em português e em inglês; antes da correção, 15 dos 16 casos reprovaram. O orçamento de JavaScript da página não subiu.
