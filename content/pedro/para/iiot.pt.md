---
familia: "iiot"
titulo: "IoT industrial"
por_que_eu:
  - "Do sensor ao banco, em máquina real: firmware ESP32 da v1.0 (03/02/2026) à v1.9 em validação, broker MQTT (Mosquitto) em servidor próprio, conector MQTT em TypeScript para o Postgres (o coletor antigo, em Python, é legado) e planta ao vivo, com a interface pública desde 08/12/2026."
  - "Medi e melhorei sem mexer na meta: p95 dos cartões de máquina de 400 a 480 ms para 155 a 222 ms (155, 142 e 159 ms na segunda rodada)."
  - "Conto a falha de campo: subcontagem e reinício em loop depois de dias de operação, que o teste de bancada não pegou; v1.9 gravada em 18/11/2026 e em validação."
requisitos:
  - requisito: "MQTT"
    cobertura: "forte"
    evidencias: ["pulse-broker-mqtt-firmware-v1-6", "pulse-firmware-v1-8", "pulse-coletor-mqtt-postgres", "pulse-v1-0-0"]
  - requisito: "SQL e bancos de dados"
    cobertura: "forte"
    evidencias: ["pulse-v1-0-0", "pulse-cadastro-maquinas-auditoria", "sgi-estoque-ledger"]
  - requisito: "DevOps para OT: containers e Linux"
    cobertura: "forte"
    evidencias: ["pulse-coletor-mqtt-postgres", "pulse-v1-0-0", "pulse-broker-mqtt-firmware-v1-6"]
  - requisito: "Firmware embarcado (ESP32, FreeRTOS, buffer em flash)"
    cobertura: "forte"
    evidencias: ["pulse-firmware-v1-2-freertos", "pulse-firmware-v1-5-buffer-flash", "pulse-firmware-v1-8"]
  - requisito: "Plataformas IIoT e SCADA"
    cobertura: "parcial"
    evidencias: ["pulse-v1-0-0"]
  - requisito: "Python"
    cobertura: "parcial"
    evidencias: ["pulse-coletor-mqtt-postgres"]
  - requisito: "Bancos de séries temporais e historiadores"
    cobertura: "parcial"
    evidencias: ["pulse-v1-0-0"]
  - requisito: "MES e Unified Namespace"
    cobertura: "parcial"
    evidencias: ["pulse-read-model-p95", "pulse-rodadas-v1-1-a-v1-2-2"]
  - requisito: "Inglês (intermediário-avançado)"
    cobertura: "parcial"
    evidencias: ["formacao-ingles-intermediario-avancado"]
  - requisito: "Nuvem gerenciada, em especial AWS"
    cobertura: "lacuna"
    evidencias: []
cases: ["pulse-iot-industrial", "agentes-ia-operacao", "gestao-aquisicao-relayout"]
---

IoT industrial é onde meu trabalho vai mais fundo: conheço a máquina, o sensor, o operador e o banco, porque os quatro estão na mesma fábrica. A lista acima mostra o que já fiz em cada parte, com a evidência; a contagem do painel só vale depois de conferida à mão, em campo.

Segurança vem antes de medir: em 25/05/2026 reorganizei o quadro de comando de uma máquina antiga, nos princípios das NR-10 e NR-12. Não é laudo nem certificação.

## Limites atuais

- Contagem: a v1.9 do firmware está em validação; falta contar à mão e comparar com o banco para fechar a conferência.
- SCADA, historiador e Unified Namespace: o Pulse ainda não está descrito nesse vocabulário nem integrado a um SCADA.
- Nuvem: o coletor roda em servidor próprio, sem nuvem gerenciada.
- Python: uso em peças pontuais; a linguagem principal dos sistemas é TypeScript.
