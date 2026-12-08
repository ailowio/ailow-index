# Linha de base dos hosts antes do deploy da v1.18.0 (Fase 9, passo 1)

- **Medida em:** 2026-12-08 04:20 BRT (a primeira medição, de 2026-12-07 23:5x, deu o mesmo resultado).
- **Como:** `curl -s -o /dev/null -m 15 -w '%{http_code} %{ssl_verify_result} %{redirect_url}' https://<host>/` e `openssl s_client -connect <host>:443 -servername <host> | openssl x509 -noout -issuer -enddate`. Só GET/HEAD e handshake TLS; no broker MQTT, só o handshake TLS na porta do broker (nada publicado nem assinado).
- **Repositório público:** hosts de terceiros/clientes aparecem como `host-NN`; a lista completa e a medição bruta estão em `.private/` (fora do git). Script: `.private/deploy/baseline.sh <rótulo>`.
- **Uso:** depois do Approve, medir de novo com o mesmo script. **Qualquer host que mudar de status em relação a esta tabela (exceto `pedro.ailow.com.br`, que deve passar a 200 com certificado Let's Encrypt) é regressão: rollback imediato** (`docs/pedro/deploy/RELATORIO-DEPLOY.md`).

| Host | HTTP | TLS verificado | Emissor do certificado | Validade |
|---|---|---|---|---|
| ailow.com.br | 200 | sim | Let's Encrypt | 2027-02-17 |
| www.ailow.com.br | 301 → https://ailow.com.br/ | sim | Let's Encrypt | 2027-02-17 |
| pedro.ailow.com.br | sem resposta válida (certificado padrão do Traefik, sem router) | não | TRAEFIK DEFAULT CERT | — |
| cloud.ailow.com.br | 200 | sim | Let's Encrypt | 2027-02-10 |
| pulse.ailow.com.br | 200 | sim | Let's Encrypt | 2027-02-24 |
| host-06 (terceiro/cliente) | 200 | sim | Let's Encrypt | 2027-02-24 |
| host-07 (terceiro/cliente) | sem resposta | — | — | — |
| host-08 (terceiro/cliente) | sem resposta | — | — | — |
| host-09 (terceiro/cliente) | 404 | sim | Let's Encrypt | 2027-01-13 |
| host-10 (terceiro/cliente) | 200 | sim | Let's Encrypt | 2027-01-13 |
| host-11 (terceiro/cliente) | sem resposta | — | — | — |
| host-12 (terceiro/cliente; broker MQTT) | 443: certificado padrão do Traefik; porta do broker: TLS válido até 2036 | — | — | — |
