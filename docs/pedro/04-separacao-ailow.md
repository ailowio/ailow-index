# Separação Pedro × Ailow (Fase 6 da SPEC, tarefa W7)

> Branch `wip/ailow-separacao`, a partir de `e91d5b6`. Só PR, sem merge (`AILOW_AUTODEPLOY=false`). Regras: 4 (zero invenção: fatos iguais, só a voz muda), 5 (confidencialidade), 6 (nenhum link do apex para o subdomínio antes do lançamento).
> Voz nova: institucional B2B ("nós", "a Ailow"). A Copel aparece como **cliente zero** ("indústria gráfica e têxtil"). O vínculo societário fica na trajetória do subdomínio.

## 1. Mecanismo (tudo atrás de `PEDRO_PUBLIC_LAUNCH`, hoje `false`)

| Peça | Onde | Flag falsa | Flag verdadeira |
|---|---|---|---|
| Bloco "Fundador" da `/sobre` | `src/pages/sobre.astro` + `linkFundador()` | texto sem link | link "Conhecer o fundador" para `https://pedro.ailow.com.br/` |
| Ícones Trajetória e Na TV da home | `appsDaHome()` em `src/config/apps.ts` | continuam (7 ícones, testes da home intactos) | saem da grade |
| Link "Trajetória" da `/sobre` | `src/pages/sobre.astro` | continua | sai (o Fundador cobre) |
| 301 das rotas pessoais | `src/config/separacao.ts` + bloco em `ops/web/nginx.conf` | **bloco comentado**, nada redireciona, rota antiga responde | PR de lançamento descomenta o bloco |

Teste: `test/separacao-ailow.test.ts` (flag falsa: `redirectsAtivos` vazio, `nginxRedirects` vazio, nenhuma linha ativa do nginx aponta para o subdomínio, nenhum arquivo de `src/` além de `separacao.ts` conhece a URL; o bloco comentado do nginx é exatamente o gerado; canários com a flag verdadeira, inclusive um detector que reprova o bloco descomentado; se alguém ligar a flag sem descomentar o nginx, o teste reprova).

## 2. Rotas pessoais e destino do redirect

| Rota no apex | Destino (flag ligada) | Observação |
|---|---|---|
| `/trajetoria` (e `/trajetoria/`) | `https://pedro.ailow.com.br/trajetoria/` | existe no subdomínio |
| `/na-tv` (e `/na-tv/`) | `https://pedro.ailow.com.br/midia/` | existe no subdomínio |
| `/bio` (e `/bio/`) | `https://pedro.ailow.com.br/` | página de campanha do Instagram, já `noindex` |
| `/pedro/entrevistas` | sem regra nova | segue 301 para `/na-tv/`, que passa a seguir para `/midia/` (2 saltos) |

## 3. Copies alterados (antes → depois)

| # | Arquivo | Antes | Depois |
|---|---|---|---|
| 1 | `src/pages/index.astro` (descrição) | Digitalizei e sensorizei a minha fábrica. Agora levo isso para outras empresas, com consultoria e cursos de IA para empresários. | Digitalizamos e sensorizamos o nosso cliente zero, a Copel. Agora levamos isso a outras empresas, com consultoria e cursos de IA para empresários. |
| 2 | `src/pages/index.astro` (título da aba) | Pedro Fernandes \| Ailow | Ailow |
| 3 | `src/pages/index.astro` (selo) | Pedro Fernandes · Ailow | Ailow |
| 4 | `src/pages/index.astro` (h1) | Digitalizei e sensorizei a minha fábrica. | Digitalizamos e sensorizamos a Copel. (versão mais longa, "o nosso cliente zero", empurrava a home para baixo do rodapé em 360×640; E2E `v02-home`) |
| 5 | `src/pages/index.astro` (proposta) | Agora levo isso para outras empresas, com consultoria e cursos de IA para empresários. | Agora levamos isso a outras empresas, com consultoria e cursos de IA. (o "cliente zero" fica na meta descrição e na imagem OG) |
| 6 | `src/layouts/Base.astro` (descrição padrão) | Pedro Fernandes, da Ailow: sistemas, sensores e IA para empresas. | Ailow: sistemas, sensores e IA para empresas. |
| 7 | `src/config/og.ts` (alt) | Pedro Fernandes, da Ailow: digitalizei e sensorizei a minha fábrica; agora levo isso para outras empresas. | Ailow: digitalizamos e sensorizamos o nosso cliente zero, a Copel; agora levamos isso a outras empresas. Foto de Pedro Fernandes, fundador. |
| 8 | `scripts/og.mjs` (h1, parágrafo, rodapé da imagem) | Digitalizei e sensorizei a minha fábrica. / Agora levo isso para outras empresas, com consultoria e cursos de IA para empresários. / Pedro Fernandes · ailow.com.br | Digitalizamos e sensorizamos o nosso cliente zero. / Agora levamos isso a outras empresas. / Ailow · ailow.com.br |
| 9 | `src/pages/consultoria.astro` (descrição) | o método que usei na Copel, a minha fábrica, ... e fale comigo no WhatsApp. | o método que usamos na Copel, nosso cliente zero, ... e fale com a Ailow no WhatsApp. |
| 10 | `src/pages/consultoria.astro` (h2) | Fiz na minha fábrica. Dá para fazer na sua. | Implantado no nosso cliente zero, a Copel. Dá para fazer na sua empresa. |
| 11 | `src/pages/consultoria.astro` (tese) | Levo para a sua empresa o método que usei na Copel: do chão de fábrica ao sistema em operação. | Levamos para a sua empresa o método que usamos na Copel, indústria gráfica e têxtil: do chão de fábrica ao sistema em operação. |
| 12 | `src/data/consultoria.ts` (etapa Diagnóstico) | Começo olhando o processo como ele é, ... | Começamos olhando o processo como ele é, ... |
| 13 | `src/data/consultoria.ts` (caso Copel) | A fábrica de que sou sócio. O método foi testado lá primeiro: ... | Indústria gráfica e têxtil, nosso cliente zero. O método foi testado lá primeiro: ... |
| 14 | `src/data/educacao.ts` (título) | Ensino IA do jeito que uso na fábrica. | Ensinamos IA do jeito que usamos no nosso cliente zero, a Copel. |
| 15 | `src/data/educacao.ts` (Sistema S) | Conheço o Sistema S ... a fábrica passou por duas consultorias ... e fiz cursos no IEL, na FIEC e no Sebrae. | Conhecemos o Sistema S ... a Copel, nosso cliente zero, passou por duas consultorias ... e o fundador da Ailow fez cursos no IEL, na FIEC e no Sebrae. |
| 16 | `src/data/educacao.ts` (palestra) | Exemplos tirados da fábrica e um primeiro uso ... | Exemplos tirados da Copel, nosso cliente zero, e um primeiro uso ... |
| 17 | `src/data/educacao.ts` (kit, quem) | Pedro Fernandes. Sócio da Copel, a fábrica onde aplico primeiro o que ensino, e fundador da Ailow, em outubro de 2025. | Pedro Fernandes, fundador da Ailow, em outubro de 2025. A Ailow aplica primeiro na Copel, nosso cliente zero, o que ensina. |
| 18 | `src/data/educacao.ts` (credenciamento) | ... e me diga do que precisa. | ... e diga à Ailow do que precisa. |
| 19 | `src/pages/educacao.astro` (áreas temáticas) | Só o que uso na Copel, com a entrada ... | Só o que a Ailow usa na Copel, com a entrada ... |
| 20 | `src/data/vem-ai.ts` (verbos das colunas) | Uso / Estou testando / Estou construindo | Usamos / Estamos testando / Estamos construindo |
| 21 | `src/data/vem-ai.ts` (título) | O que eu uso, o que estou testando e o que estou construindo. | O que usamos, o que estamos testando e o que estamos construindo. |
| 22 | `src/data/vem-ai.ts` (7 frases dos cartões) | Uso ... / Estou testando ... da fábrica / Estou construindo ... | Usamos ... / Estamos testando ... da Copel / Estamos construindo ... |
| 23 | `src/pages/vem-ai.astro` (título e descrição) | o que uso, o que estou testando e o que estou construindo / o que o Pedro usa, testa e constrói | o que usamos, o que estamos testando e o que estamos construindo / o que a Ailow usa, testa e constrói |
| 24 | `src/data/ia-no-seu-negocio.ts` (pedir-bem) | Fiz um curso ... Depois, escrevi o prompt de branding da Ailow. | O fundador da Ailow fez um curso ... Depois, escreveu o prompt de branding da Ailow. |
| 25 | idem (audio-texto) | Mando um áudio no Telegram e recebo o texto de volta. | Um áudio enviado no Telegram volta como texto. |
| 26 | idem (pergunta-producao) | Pergunto em português, pelo Telegram, e uma IA consulta ... | A pergunta é feita em português, pelo Telegram, e uma IA consulta ... |
| 27 | idem (boletos, comprovantes-folha) | montei um fluxo no n8n | montamos um fluxo no n8n |
| 28 | idem (producao-textil) | Implementei ... e comecei o de produção de teares | Implementamos ... e começamos o de produção de teares |
| 29 | idem (portal-cliente) | Fiz um portal ... Ainda não afirmo uso por clientes. | Fizemos um portal ... Ainda não afirmamos uso por clientes. |
| 30 | idem (abertura gráfica e têxtil) | A Copel, a fábrica de que sou sócio, ... usos que tenho lá ... como eu levaria cada um | A Copel, nosso cliente zero, ... usos que temos lá ... como levaríamos cada um |
| 31 | idem (abertura comércio e serviço) | já roda comigo, na Copel | já roda na Copel |
| 32 | idem (4 descrições de setor) | tirados do que o Pedro usa / do que o Pedro já usa | tirados do que a Ailow usa / do que a Ailow já usa |
| 33 | idem (legenda, índice) | O que eu uso, ... / prática do Pedro / do que eu uso | O que a Ailow usa, ... / prática da Ailow / do que a Ailow usa |
| 34 | `src/data/diario.ts` (descrição) | Diário de obra do Pedro Fernandes: ... | Diário de obra da Ailow: ... |
| 35 | `src/data/diario.ts` (título da vitrine) | Os 3 que eu mostraria numa visita | Os 3 que mostramos numa visita |
| 36 | `src/pages/explorar/index.astro` (descrição) | fluxos reais do n8n de Pedro Fernandes | fluxos reais do n8n da Ailow |
| 37 | `src/pages/sobre.astro` (Prova) | registrado no portfólio de changelog do fundador | registrado no Diário de obra da Ailow |
| 38 | `src/pages/sobre.astro` (links) | Portfólio completo | Diário de obra completo |
| 39 | `src/pages/sobre.astro` (novo bloco) | (não existia) | **Fundador**: "Pedro Fernandes, fundador da Ailow desde outubro de 2025. Trabalha com IoT, dados e automação no chão de fábrica." (fatos já publicados em `/pedro`); link só com a flag ligada |

39 linhas na tabela (algumas agrupam trechos parecidos). Nenhum número, cliente ou fato novo.

## 4. O que ficou de fora (decisões da EXECUTORA ou do Pedro)

1. **Páginas `/trajetoria`, `/na-tv` e `/bio` seguem no apex.** Apagá-las agora quebraria `test/indexacao.test.ts`, `peso.test.ts`, `v07`, `v18` (indexação/orçamento, que não se alteram) e deixaria o conteúdo fora do ar até o subdomínio ser lançado. Elas saem com o lançamento: PR que liga a flag, descomenta o nginx, remove as páginas e ajusta os testes de conteúdo.
2. **`/apresentacao`, `/cartao` e os botões do WhatsApp** ("Oi, Pedro!", "Muito prazer, meu nome é Pedro...") ficaram: o cartão de visita e o contato comercial dependem da voz do Pedro e são travados por `test/apresentacao.test.ts`, `test/cartao.test.ts`, `test/contato.test.ts` (conteúdo) e por E2E. Decisão: virar institucional, migrar para o subdomínio ou ficar.
3. **Perfil do `/pedro/` (Diário de obra)**: o cartão "Pedro Fernandes ... sócio da Copel" e os links `/na-tv` e `/trajetoria` ficaram (E2E `pedro-feed` trava `.perfil a[href="/na-tv"]`).
4. **`public/og/ailow.png` não foi regenerada** (o Chromium do Playwright não está instalado na worktree). O `scripts/og.mjs` e o `alt` já estão no texto novo: rodar `node scripts/og.mjs` antes do PR. Até lá, a imagem ainda mostra o texto antigo.
5. **Home em 360x640**: o h1 e a proposta mudaram de tamanho; o E2E `v02-home` (sem rolagem) não foi rodado (sem servidor, L-0012). Rodar antes do PR.
6. **Cartões dos `src/content/prs/*`** (corpo do Diário de obra) não foram tocados (fora do escopo); algumas entradas estão em 1ª pessoa e valem nos dois sites.
7. **Pulse e Cloud** já estavam em voz institucional; não mudaram.
