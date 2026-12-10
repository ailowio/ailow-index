# ADR 011: Mídia longa hospedada no próprio site (release do GitHub + `ADD --checksum` na imagem)

- **Status:** Aceito (2026-12-10)
- **Data:** 2026-12-10 (rodada 3 do pedro.ailow.com.br, sessão S1)
- **Decisores:** o Pedro delegou a decisão ao orquestrador (Claude Opus) por estar ausente ("o site pronto de manhã"; decisão D-R3-01 em `docs/pedro/rodada-3/PLANO.md`). Proposta, alternativas e este registro são da sessão S1. A aprovação do deploy continua com o Pedro (L-0027).
- **Tier do app:** A (sem mudança)
- **Regras do harness relacionadas:** ARQ (decisão estrutural ⇒ ADR), OPS-04/05, AUD-24/27/60..69, SEC-01/12, TEST-01
- **Relacionado:** ADR 005 (zero terceiros antes do toque, YouTube com fachada), ADR 008 (contrato bancada → site), ADR 010 (subdomínio pedro)

## Contexto

O Pedro pediu que todas as peças aprovadas da bancada estejam no site (Q30, Q31, Q38): a apresentação A03 (8 min 27 s), o
master do Ailow Cloud (6 min 24 s), as 3 entrevistas da série (7:13, 4:25, 3:27) e as 3 entrevistas completas de TV
(UFC 32:09, Record 2:45, Globo 3:18). Somam cerca de 70 minutos. O contrato do ADR 008 só aceita vídeo hospedado de até
90 s e 10 MB; acima disso exigia `youtube_id` (ADR 005). Três fatos limitam o desenho:

1. O repositório é **público** e o GitHub recusa arquivo acima de 100 MB num push comum.
2. O deploy só pode usar o pipeline existente (ADR 004): mudança manual em produção é proibida (AUD-24).
3. O Pedro está ausente: não há quem suba vídeo para o YouTube nem para um bucket.

## Decisão (D-R3-01)

1. **Contrato de pacote longo** (`hospedagem: "release"` no `site.json`, `formato` 16:9 ou 9:16): `video-720p.mp4` (H.264
   High, `yuv420p`, 1280x720 ou 720x1280, CRF 26-28, `-maxrate 1.6M`, AAC 96 kbps, `faststart`), `poster.webp` ≤ 80 KB,
   `legenda.pt.vtt` obrigatória e `legenda.en.vtt` opcional. **Tetos próprios** em `TETOS_LONGO` (`src/midia/pacote.ts`):
   ≤ 250 MB por arquivo, ≤ 35 min, bitrate médio ≤ 1,6 Mbps (bytes × 8 / duração). Os tetos do pacote curto (90 s, 10 MB)
   não mudam. Pacote fora do contrato é recusado inteiro (canários em `test/midia/pacote-longo.test.ts`).
2. **O `.mp4` longo não entra no git.** O `npm run importar-midia` copia pôster e legendas para
   `public-pedro/midia-longa/<slug>/` (git), copia o mp4 para o conjunto da release
   (`D:/apps/_scratch/midia-longa-release/<slug>.mp4`) e para uma prévia local
   (`public-pedro/midia-longa/<slug>/video-720p.mp4`, no `.gitignore` e no `.dockerignore`), e grava o manifesto
   `src-pedro/conteudo/midia-longa.json` (bytes, sha256, URL da release, caminhos servidos, legendas).
3. **Os mp4 são anexos da release `midia-longa-2026-12-10` do próprio repositório** e entram na imagem por
   `ADD --checksum=sha256:<hash> --chown=101:101 --chmod=0644 <url> /usr/share/nginx/pedro/midia-longa/<slug>/video-720p.mp4`,
   uma linha por peça, no estágio runtime **antes** do `COPY --from=build /site/dist-pedro` (camada própria, reaproveitada
   entre deploys enquanto as linhas não mudarem). O hash pinado faz o build falhar cedo se o arquivo da release for trocado
   ou apagado. `test/pedro/midia-longa.test.ts` reprova se Dockerfile e manifesto divergirem (slug, hash, URL, destino).
4. **O build não leva a prévia ao `dist-pedro`:** a integração (`scripts/integracao-midia-pedro.mjs`) remove
   `midia-longa/*/video-720p.mp4` no fim do build; em produção o arquivo vem só do `ADD`.
5. **nginx:** `location ^~ /midia-longa/` no server do pedro, com os cabeçalhos do pedro, `types` próprio (mp4, vtt, webp),
   `charset utf-8` para `text/vtt`, `expires 30d` e nenhum `max_ranges` (o nginx estático atende Range por padrão; o
   `<video>` pede 206). A CSP já tem `media-src 'self'` (a mídia é do próprio domínio: sem terceiro, ADR 005 intacto).

## O que a documentação do Docker diz sobre `ADD --checksum` (lida em 2026-12-10)

Fonte: <https://docs.docker.com/reference/dockerfile/#add>, lida na íntegra da seção ADD.

- Sintaxe `ADD [--checksum=<hash>] <src> ... <dir>`; para HTTP "the checksum is the SHA-256 content digest, formatted as
  `sha256:<hash>`. SHA-256 is the only supported hash algorithm". O exemplo da página não usa diretiva `# syntax=`.
- Permissão padrão de arquivo remoto: "the destination will have permissions of 600". Por isso o ADD leva `--chmod=0644`
  (o nginx roda como uid 101, não root). A página diz só "ADD --chmod: See COPY --chmod" e "ADD --chown: See COPY --chown".
- Destino sem barra final vira o nome do arquivo (`ADD http://example.com/foo /bar` cria `/bar`); a URL precisa de caminho
  não trivial. Sem autenticação em `ADD`.
- Tabela de opções: `--checksum` a partir do Dockerfile 1.6; `--chmod` a partir do 1.2.
- **Não confirmado pela página:** se `--chown`/`--chmod` valem para fonte URL; o dono do arquivo remoto; se `ADD` segue
  redirecionamentos (a URL de download de release do GitHub redireciona para o armazenamento); se `--checksum` é estável (a
  página só marca como "labs" `FROM --reset`, `LABEL --unset` e `ENV --unset`); qual versão do frontend vem embutida no
  BuildKit quando não há `# syntax=`. **Nada disso foi exercitado num `docker build` na S1** (o
  daemon do Docker não estava ativo na máquina e a release ainda não existe). Primeiro build real: o job `imagem` do CI, depois
  que a release for criada; se `--chown`/`--chmod` ou o redirecionamento falharem, o build quebra no passo `ADD` e o ajuste
  (por exemplo baixar com `RUN wget` num estágio e `COPY --from`, mantendo o `sha256sum -c`) cabe num PR pequeno. O
  `Dockerfile` não leva `# syntax=`: a página não o exige para `--checksum`.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **YouTube com fachada (ADR 005)** | Exige o Pedro subir os vídeos (ele está ausente) e põe um terceiro no caminho de 70 min de conteúdo; o visitante passa a depender de Google/consentimento. Continua válida para peças que o Pedro prefira publicar lá. |
| **Git LFS** | A cota de banda do GitHub é consumida a cada checkout (o CI faz vários por PR) e o repositório é público: cota estourada quebra o CI. O arquivo ainda precisaria de `git lfs` no build da imagem. |
| **Git puro** | Arquivo > 100 MB é recusado (a entrevista da UFC tem 176 MB mesmo a 720p) e o histórico público incharia para sempre: não dá para "desfazer" sem reescrever histórico. |
| **Volume na VPS** | Mudança em produção fora do pipeline (AUD-24), sem PR nem evidência, e o ambiente deixaria de ser reproduzível a partir do repositório. |

## Consequências

- A imagem cresce com a soma dos 8 mp4: 381,5 MB (medido na S1, `docs/pedro/rodada-3/sessoes/S1.md`). A camada dos
  `ADD` vem antes do `dist-pedro`: trocar uma página não rebaixa os vídeos; trocar um vídeo troca só as camadas seguintes.
- Pôster e legendas ficam no git (pequenos, revisáveis no PR); o vídeo não é revisável no diff: a evidência de aprovação é
  `aprovado_por`/`aprovado_em` do `site.json` da bancada e o sha256 pinado no manifesto (conferido pelo teste).
- Interface nova no inventário de auditoria: I-14 (release do GitHub → imagem), dono Pedro.
- O CI do `main` e o job `imagem` passam a baixar a release a cada build sem cache: **a release tem de existir antes do PR
  ser integrado**, ou o build da imagem falha (de propósito: falhar cedo é melhor que publicar sem os vídeos).

## Riscos

- **Disco e transferência da VPS:** a imagem maior ocupa disco no host e leva mais tempo para o pull. Medir o tamanho da
  imagem antes do deploy e olhar o disco do host (`df`); a limpeza de imagens antigas é rotina do host, não deste repositório.
- **Release apagada ou arquivo trocado:** o build falha no hash (`--checksum`), sem publicar vídeo errado. Mitigação: não
  apagar a release; para trocar uma peça, nova release (nova tag) + novo hash no mesmo PR.
- **GitHub fora do ar durante o build:** o build da imagem falha; deploy adiado, nada em produção muda.
- **Peça com dado sensível em tela/fala:** o linter vê só texto (`site.json`, legendas); o conteúdo do vídeo é revisado pelo
  Pedro na bancada (limite declarado, igual ao ADR 008).

## Revisão

Revisitar quando (a) a mídia longa passar de ~1 GB na imagem, (b) o Pedro quiser trocar peças com frequência (aí pede um
armazenamento de objetos com o mesmo contrato de hash) ou (c) o GitHub mudar os limites de anexo de release. Reaplicar o
`ADD --checksum` a cada troca de peça passa pelo mesmo PR do manifesto.
