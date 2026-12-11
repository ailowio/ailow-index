# Imagem de produção do site (S11). Contexto de build = raiz do repositório:
#   docker build -t ailow-index:local .
# Comentários sempre em linha própria (L-0001): o Docker não aceita comentário na mesma linha da instrução.

# ---- build: Astro gera o dist/ e o script de CSP calcula os hashes dos scripts inline ----
FROM node:22.23.4-alpine3.24 AS build
WORKDIR /site
COPY package.json package-lock.json ./
# --ignore-scripts: nenhum script de terceiros roda no build.
RUN npm ci --ignore-scripts
COPY astro.config.mjs tsconfig.json ./
COPY src src
COPY public public
# W1-e (D-P01): segundo build, o do subdomínio pedro.ailow.com.br (npm run build roda os dois).
COPY astro.pedro.config.mjs astro.pedro.config.mjs
# Rodada 2 (D-R05/D-R42): a config do pedro importa a integração que copia os vídeos da bancada para o dist-pedro.
# test/pedro/dockerfile-imports.test.ts reprova import local de config que não esteja aqui e no .dockerignore.
COPY scripts/integracao-midia-pedro.mjs scripts/integracao-midia-pedro.mjs
COPY src-pedro src-pedro
COPY public-pedro public-pedro
# content/pedro (W4/W6): conteúdo das coleções do subdomínio. test/pedro/nginx-pedro.test.ts reprova se a pasta
# existir e o Dockerfile não a levar (se a pasta for removida, tirar esta linha e o `!content` do .dockerignore).
COPY content content
# /versoes lê o CHANGELOG.md no build.
COPY CHANGELOG.md CHANGELOG.md
COPY scripts/csp.mjs scripts/csp.mjs
# V16: /como-e-feito conta arquivos de teste e lê os tetos de peso no build (src/data/como-e-feito-contagens.ts).
# Só entram no estágio de build; o runtime leva apenas o dist/.
COPY scripts/orcamentos-peso.json scripts/orcamentos-peso.json
COPY test test
COPY e2e e2e
ENV ASTRO_TELEMETRY_DISABLED=1
RUN npm run build
RUN node scripts/csp.mjs dist /site/csp-hashes.conf
# Hashes do dist-pedro em arquivo e variável próprios (o server do pedro tem a sua CSP).
RUN node scripts/csp.mjs dist-pedro /site/csp-hashes-pedro.conf csp_script_hashes_pedro

# ---- runtime: nginx sem root, só o dist/ ----
# Escuta na 8080 (não precisa de privilégio). Nada de Node, npm ou código-fonte aqui.
# 2026-11-20: linha mainline 1.31.7. A 1.30.6 tem 4 CVEs CRITICAL e 2 HIGH (corrigidas no nginx 1.30.7-r0),
# e a imagem 1.30.7 não foi publicada (a "stable" do Docker Hub parou em 2026-10-19). O apk upgrade não troca
# o nginx, que vem do repositório do próprio nginx. Voltar à linha estável quando sair uma 1.30.x corrigida.
FROM nginxinc/nginx-unprivileged:1.31.7-alpine3.24 AS runtime
# Patches de segurança do Alpine publicados depois da imagem base (gate SEC-12: o Trivy barra CRITICAL/HIGH com correção).
# Root só neste passo; volta ao usuário nginx (uid 101) logo depois.
USER root
RUN apk upgrade --no-cache
# Mídia longa (ADR 011): pastas pré-criadas com 0755 e dono 101 ANTES dos ADD. Se o ADD criasse a pasta, o --chmod=0644
# valeria também para ela (sem x) e o nginx responderia 403 em todo o pedro (CI do PR #58, 2026-12-10).
# test/pedro/midia-longa.test.ts reprova se faltar a pasta de algum ADD.
RUN install -d -o 101 -g 101 -m 0755 /usr/share/nginx/pedro /usr/share/nginx/pedro/midia-longa \
    /usr/share/nginx/pedro/midia-longa/a03-apresentacao \
    /usr/share/nginx/pedro/midia-longa/ailow-projeto-final-master \
    /usr/share/nginx/pedro/midia-longa/entrevista-p1-improvisar-sob-pressao \
    /usr/share/nginx/pedro/midia-longa/entrevista-p2-teoria-na-pratica \
    /usr/share/nginx/pedro/midia-longa/entrevista-p3-da-dor-ao-sistema \
    /usr/share/nginx/pedro/midia-longa/sebrae-comunica-2026 \
    /usr/share/nginx/pedro/midia-longa/tv-cidade-record \
    /usr/share/nginx/pedro/midia-longa/tv-ufc-experiencias-inspiradoras \
    /usr/share/nginx/pedro/midia-longa/tv-verdes-mares-globo
USER 101
COPY ops/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY ops/web/seguranca.conf /etc/nginx/ailow/seguranca.conf
COPY --from=build /site/csp-hashes.conf /etc/nginx/ailow/csp-hashes.conf
COPY --from=build /site/dist /usr/share/nginx/html
# Subdomínio pedro (W1-e): conf de cabeçalhos, hashes de CSP e o dist-pedro, servidos pelo 2º server do nginx.conf.
COPY ops/web/seguranca-pedro.conf /etc/nginx/ailow/seguranca-pedro.conf
COPY --from=build /site/csp-hashes-pedro.conf /etc/nginx/ailow/csp-hashes-pedro.conf
# Mídia longa (ADR 011, D-R3-01): os mp4 são anexos da release midia-longa-2026-12-10 do repositório, pinados por sha256.
# Hash errado, arquivo trocado ou release apagada derrubam o build aqui, antes de publicar. --chown/--chmod: o arquivo
# remoto nasce 600 e o nginx roda como uid 101. Antes do COPY do dist-pedro para a camada ser reaproveitada entre deploys.
# test/pedro/midia-longa.test.ts reprova se estas linhas divergirem de src-pedro/conteudo/midia-longa.json.
ADD --checksum=sha256:e311f23228a8967da6fd1d22ce733c01c9c33df0420d6c6d2f729933499572a5 --chown=101:101 --chmod=0644 https://github.com/ailowio/ailow-index/releases/download/midia-longa-2026-12-10/a03-apresentacao.mp4 /usr/share/nginx/pedro/midia-longa/a03-apresentacao/video-720p.mp4
ADD --checksum=sha256:68b39c6dfa9ae2cc0b4412bf59771551767127051f398012173fb7f57b0a98e5 --chown=101:101 --chmod=0644 https://github.com/ailowio/ailow-index/releases/download/midia-longa-2026-12-10/ailow-projeto-final-master.mp4 /usr/share/nginx/pedro/midia-longa/ailow-projeto-final-master/video-720p.mp4
ADD --checksum=sha256:447cf38649fdab2df52640741af87256d10bdd7a3140e4cb37e4179acdd38155 --chown=101:101 --chmod=0644 https://github.com/ailowio/ailow-index/releases/download/midia-longa-2026-12-10/entrevista-p1-improvisar-sob-pressao.mp4 /usr/share/nginx/pedro/midia-longa/entrevista-p1-improvisar-sob-pressao/video-720p.mp4
ADD --checksum=sha256:ca19bca9b9fb1d14c2e6a52c8573581503e9fc8fa888bbd092adef65707f004a --chown=101:101 --chmod=0644 https://github.com/ailowio/ailow-index/releases/download/midia-longa-2026-12-10/entrevista-p2-teoria-na-pratica.mp4 /usr/share/nginx/pedro/midia-longa/entrevista-p2-teoria-na-pratica/video-720p.mp4
ADD --checksum=sha256:9dc6be953189335c6c12b28ca17e36ba923b7b85304e44c5140f379f9eaaaef3 --chown=101:101 --chmod=0644 https://github.com/ailowio/ailow-index/releases/download/midia-longa-2026-12-10/entrevista-p3-da-dor-ao-sistema.mp4 /usr/share/nginx/pedro/midia-longa/entrevista-p3-da-dor-ao-sistema/video-720p.mp4
ADD --checksum=sha256:50aa56bb55876b7286a4caeb3bc01acddb97346602712cc153840c005e4728ea --chown=101:101 --chmod=0644 https://github.com/ailowio/ailow-index/releases/download/midia-longa-2026-12-10/sebrae-comunica-2026.mp4 /usr/share/nginx/pedro/midia-longa/sebrae-comunica-2026/video-720p.mp4
ADD --checksum=sha256:8e2fe94d64f0104ebe92630cbd2cd658cbbb316c6155c04e803406940ffa3eac --chown=101:101 --chmod=0644 https://github.com/ailowio/ailow-index/releases/download/midia-longa-2026-12-10/tv-cidade-record.mp4 /usr/share/nginx/pedro/midia-longa/tv-cidade-record/video-720p.mp4
ADD --checksum=sha256:28cb28ba6dbe89c4c3d275ef4fb3c97edc1ddd3af2c8f7394ec618893cc82f05 --chown=101:101 --chmod=0644 https://github.com/ailowio/ailow-index/releases/download/midia-longa-2026-12-10/tv-ufc-experiencias-inspiradoras.mp4 /usr/share/nginx/pedro/midia-longa/tv-ufc-experiencias-inspiradoras/video-720p.mp4
ADD --checksum=sha256:0469a75213513f3ed5f286c204f6a681fbf0f039c0fef55646198a9a6cd4302d --chown=101:101 --chmod=0644 https://github.com/ailowio/ailow-index/releases/download/midia-longa-2026-12-10/tv-verdes-mares-globo.mp4 /usr/share/nginx/pedro/midia-longa/tv-verdes-mares-globo/video-720p.mp4
COPY --from=build /site/dist-pedro /usr/share/nginx/pedro
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/health || exit 1
