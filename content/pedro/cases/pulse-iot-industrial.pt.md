---
titulo: "Pulse: IoT industrial do sensor ao banco"
cliente: "Copel (indústria gráfica e têxtil)"
periodo: "fev/2026 a dez/2026"
status: "producao"
stack: ["ESP32", "FreeRTOS", "LittleFS", "MQTT", "Mosquitto", "TypeScript", "Fastify", "React", "Mantine", "Python", "Postgres", "RLS", "Docker", "Docker Swarm", "GitHub Actions", "Playwright", "k6", "PWA"]
evidencias: ["pulse-firmware-v1-0", "pulse-firmware-v1-2-freertos", "pulse-firmware-v1-3-v1-4", "pulse-firmware-v1-5-buffer-flash", "pulse-broker-mqtt-firmware-v1-6", "pulse-firmware-v1-8", "pulse-mvp-desmontado", "pulse-subcontagem-firmware-v1-9", "pulse-piloto-novo-fabrica", "pulse-coletor-mqtt-postgres", "pulse-v1-0-0", "pulse-read-model-p95", "pulse-rodadas-v1-1-a-v1-2-2", "pulse-cadastro-maquinas-auditoria", "gestao-nr10-nr12-quadro-de-comando", "pulse-stack-arquitetura-adrs", "pulse-interface-publica"]
familias: ["B", "A"]
resumo: "Produção de teares do sensor ao banco: firmware ESP32 v1.0 a v1.9, MQTT, Postgres com RLS. p95 dos cartões de 400-480 para 155-222 ms; v1.0.0 em 15 h; v1.2.2 em 02/12/2026, com a interface pública desde 08/12."
---

**Atualizado em 10/12/2026.** **Em uma linha:** do sensor indutivo ao cartão da máquina na tela, tudo meu: firmware de gateway ESP32 (v1.0 a v1.9), broker MQTT em servidor próprio, banco multiempresa e planta ao vivo. O p95 de leitura dos cartões caiu de 400 a 480 ms para 155 a 222 ms (155, 142 e 159 ms na segunda rodada), sem mexer na meta.

## Contexto

Monitorar a produção dos teares da Copel (indústria gráfica e têxtil) por sensores, sem depender de apontamento manual. A ideia nasceu em janeiro de 2026, e aprendi eletrônica do zero: sensor, firmware, caixa e solda. O firmware v1.0 do gateway ESP32 é de 03/02/2026. Em abril de 2026 apresentei o sistema numa palestra no Sindigráfica-CE. Antes de qualquer sensor de monitoramento, em 25/05/2026, reorganizei o quadro de comando de uma máquina antiga: fiação sem padrão, botoeira falhando e manutenção baseada na memória do operador viraram fiação identificada e parada de emergência acessível, nos princípios das NR-10 e NR-12 (não é laudo nem certificação).

## Problema

Tornar a contagem de produção confiável em máquina real, de ponta a ponta: pulso no sensor, mensagem, banco, estado da máquina na tela. O teste de bancada não reproduz o chão de fábrica: o que importa aparece depois de dias de operação.

## Restrições

- Fábrica em operação: o equipamento fica no chão, com rede que cai. O buffer em flash do gateway existe para isso (cerca de 8 dias na v1.5 e cerca de 4 dias, sem rede, na v1.8 com 25 entradas).
- Contagem tem de bater com a contagem manual; só a conferência em campo prova isso.
- Dados de mais de uma empresa no mesmo banco, com isolamento forçado (RLS).
- Meta numérica de p95 na leitura dos cartões, tratada como critério de aceite, não como sugestão.

## Decisões e trade-offs

- **Firmware em etapas, com data e escopo.** v1.0 por HTTPS (03/02/2026), v1.2 com fila e tarefas FreeRTOS (10/02), v1.3 e v1.4 com 4 e 8 entradas e bucket de 60 s (23/03), v1.5 com 16 canais e buffer persistente em flash (11/07), v1.6 escrita para MQTT mas não gravada em hardware (14/07), v1.7 em bancada, v1.8 com 25 entradas em campo (20 e 21/10/2026, só no gateway 1; o gateway 2 recebeu a v1.7).
- **Broker MQTT (Mosquitto) em servidor próprio.** O coletor antigo, em Python, ficou numa pasta de legado; o conector novo, em TypeScript (mqtt.js), só insere no banco bruto e guarda um spool em disco se o banco cair, porque a coleta nunca pode depender do processamento (ADR 002). Custo: eu opero a infraestrutura.
- **Interface pública, repositório privado.** Em 08/12/2026 a interface do Pulse (v1.2.2 em produção) passou a ser pública no site, com o meu aval; o repositório segue privado, com 13 ADRs.
- **Recriar o Pulse como produto próprio** em 25/11/2026: mapeei o módulo antigo dentro do SGI, escrevi a especificação com as decisões fechadas e um plano de 20 sessões e desliguei os agendamentos do módulo antigo, pausados e não excluídos.
- **Não mexer na meta de p95; mudar o desenho.** Duas mudanças, cada uma num PR, e uma nova medição depois de cada uma.
- **Deploy por SSH com token efêmero e backup**, e qualquer alteração de produção feita fora do pipeline vira um registro com o que foi feito, quando, com qual backup e como desfazer (cadastro de 29 cores no banco, em 01/12/2026).

## Arquitetura

Sensor indutivo, módulos de 8 entradas e gateway ESP32 (FreeRTOS, fila, buffer em flash) publicam por MQTT no broker. O conector grava no Postgres; a camada bruta é particionada por mês. Um worker calcula estados e produção por camadas com marca-d'água e mantém um read model dos cartões. A API serve a planta ao vivo por SSE, com RLS forçada por empresa, login com papéis, PIN do operador e TOTP do administrador. O monorepo tem 4 serviços (API, conector, worker e web) e 4 pacotes (contratos, domínio, banco e simulador de gateway), em Node 22 e TypeScript, com Fastify 5, Zod 4 e um PWA em React 19 e Mantine 9. Imagem, stack em Docker Swarm, CI com E2E em stack efêmera (Playwright) e estudo de capacidade com k6.

## O que quebrou e como corrigi

- **MVP de oito teares desmontado.** O primeiro teste de sensores, que contava a produção em oito teares, foi desmontado em 28/08/2026, com cabeamento e placa retirados. O piloto seguinte foi montado do zero e é a implantação que segue na fábrica.
- **Subcontagem e reinício em loop.** O teste de bancada não pegou. Depois de dias com os gateways no chão de fábrica, a contagem ficou abaixo da média que o MVP recebia. A primeira hipótese foi perda de pulsos antes de chegarem ao gateway; a comparação entre o código anterior e o novo apontou fragilidades dentro do próprio firmware. Com quatro ou cinco dias de operação, o gateway entrou em reinício em loop e parou de enviar. Revisei o código várias vezes e gravei a v1.9 nos dois gateways em 18/11/2026, no fim do expediente. As primeiras leituras apontaram para a faixa de antes, com apoio parcial. A validação em campo começou em 19/11.
- **p95 acima da meta.** A primeira medição, em 26/11/2026, ficou entre 400 e 480 ms. Primeira mudança: o worker passou a manter o read model dos cartões, e o p95 caiu para 191, 191 e 222 ms nos três cenários. Segunda: os dados de saída passaram a vir prontos no cartão da máquina, e o p95 ficou em 155, 142 e 159 ms. As medições estão nos títulos dos commits, e a retenção foi decidida em ADR.
- **Falha de fuso no E2E.** Um teste falhou por fuso horário; passou a rodar com o navegador no fuso da empresa, como os tablets reais (v1.1.0).

## Resultado

- p95 dos cartões: de 400 a 480 ms para 155 a 222 ms (191, 191 e 222 ms após o read model; 155, 142 e 159 ms após os dados de saída prontos no cartão).
- Pulse v1.0.0 publicado cerca de 15 horas depois do primeiro commit do repositório novo, em plano de 20 sessões (S01 a S20); depois, tags v1.1.0, v1.2.0, v1.2.1 e v1.2.2 e ADRs 011 a 013, guiadas por uso em fábrica.
- Cadastro das máquinas e da variável Cor (29 cores de polipropileno e poliéster) com registro de auditoria e backup antes do SQL.
- Novo piloto de sensores implantado na fábrica em novembro de 2026; 27 máquinas cadastradas com sensor no Pulse em 01/12/2026.
- v1.2.2 publicada em 02/12/2026; interface pública no site desde 08/12/2026.
- Capacidade medida com k6 em 300 máquinas simuladas, incluindo a rodada que reprovou antes das correções.
- Firmware v1.9 ainda em validação em campo (acima).

## Stack

ESP32, FreeRTOS, LittleFS, MQTT (Mosquitto), Python, Postgres com RLS, Docker e Docker Swarm, GitHub Actions, Playwright, k6, PWA.
