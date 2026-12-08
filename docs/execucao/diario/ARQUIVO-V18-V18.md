### V18 — Trajetória — 2026-11-23 — Claude Opus 5.5 (subagente de UI)
Leu: CLAUDE.md, Contrato, retomada, V14; TRAJETORIA.md §1 e §4 da bancada; 9 trechos curtos da transcrição local de 19/11 (só para conferir marca e fato).
Feito: `/trajetoria` (pedido do Pedro, antes da V15): traço SVG desenhado pela rolagem (CSS `view-timeline`; sem suporte, IntersectionObserver), paradas reveladas por recorte, contador fixo "ano · N ferramentas até aqui"; 10 marcos à mão com fonte + 12 destaques do feed + toda entrada com ferramenta nova (chips na 1ª aparição, 72 no total; HeyGen na #071, ElevenLabs na #082). Sem JS ou com movimento reduzido: estático e inteiro. 7º ícone na home; links na /apresentacao (e /bio), /sobre e Diário de obra; sitemap e orçamento. Versão 1.15.0.
Decisões (delegação): layout só "jul 2025" (bancada diz 19/07, a transcrição "17 de julho, um sábado"); No Code Startup fora como marco (sem data; o Supabase entra pela #021); #057 é a fonte do marco da v2 (a entrada vira o marco); nomes barrados por lista de permitidos (maiúscula fora da lista reprova; nenhum nome real no repo); grade da home segue com 3 colunas (UXM-10), o 7º abre a 3ª fileira.
Testes antigos alterados (comentário V18 · 2026-11-23): `indexacao.test.ts` (+/trajetoria/), contagem 6→7 em `v02-home.test.ts`, `home-app`, `v02-home`, `voltar-regressao`, títulos em `f0-trilha-rapida`; `apresentacao.test.ts` (+ link).
Canários (L-0006): sem a guarda de movimento reduzido (2 E2E vermelhos); chip com 23rem (2 vermelhos em 360); sem `scroll-padding` (Shift+Tab sob o contador: 2 vermelhos); sem a regra de foco (4 vermelhos); "R$", #999 e chip sem a 1ª aparição (9 Vitest vermelhos; o build cai com #999). Revertidos.
Falha no caminho: o minificador juntou `animation-timeline` no shorthand e o Chrome descartou (nada animava); agora só longhands.
Números: Vitest 742 → 777; E2E 1052 → 1106 passed; JS 1,32/2 KiB; peso 18,6/60 KiB.
Screenshots: `D:/apps/.playwright-mcp/auditoria/v18/`.

