# Referências de fundo (A08, rodada 2)

Pesquisa de 2026-12-08 por busca na web. Limite honesto: li os títulos e os resumos dos resultados da busca; não abri
cada página, nem vi os portfólios por dentro. O que está abaixo é o padrão técnico descrito, não a cópia de um site.

| # | Referência | O que se aproveita | O que não |
|---|---|---|---|
| 1 | [Aceternity, Background Dots Masked](https://ui.aceternity.com/blocks/backgrounds/background-with-dots-masked) | Pontilhado fino que some nas bordas por máscara radial, puxando o olhar para o conteúdo central | A biblioteca (React/Tailwind): só a ideia, em CSS puro |
| 2 | [DEV Community, CSS dotted background](https://dev.to/codingdudecom/css-dotted-background-4m20) e [CodePen ni554n](https://codepen.io/ni554n/pen/KKXeRyp) | Ponto de 1 px com `radial-gradient` repetido por `background-size`, tamanho e cor em variáveis | Cor fixa: aqui a cor vem dos tokens, nos 2 temas |
| 3 | [CSS Grid Backgrounds, tema blueprint](https://csswitch.github.io/jekyll-blueprint-theme/2024/01/22/css-grid-backgrounds/) | Grade técnica de duas escalas (fina e principal) só com gradientes, sem imagem | Linhas fortes (opacidade 0,6): aqui a opacidade fica abaixo de 0,08 para não competir com o texto |
| 4 | [Fading grid gradient background](https://freefrontend.com/code/fading-grid-gradient-background-2026-02-05/) | Grade que se desfaz com a distância do topo, deixando o miolo da página limpo | Animação: nada se move (reduz custo e respeita `prefers-reduced-motion`) |
| 5 | [Fluttertop, spotlight hover](https://webflow.com/made-in-webflow/website/spotlight-hover-effect) | Brilho radial suave na cor da marca atrás do topo | Brilho que segue o cursor (JS) e `fixed` com blur: custo de pintura no celular |

Ruído (textura): a busca não trouxe referência utilizável; fica de fora (exigiria imagem ou filtro SVG).

## O que foi implementado (`src-pedro/styles/pedro.css`, bloco "Fundo")

- Brilho radial na cor de acento (amarelo, 9 % no escuro, 7 % no claro) no topo da página.
- Grade técnica de 32 px, linha de 1 px a 4 % de opacidade, mais um passo maior (128 px) a 6 %.
- Tudo em `background-image` do `body`: sem imagem, sem fonte, sem `background-attachment: fixed`, sem blur, sem JS.
- Conteúdo textual fica sobre as superfícies (`--superficie`) quando é cartão; o texto corrido fica sobre a grade, a 4 %.
