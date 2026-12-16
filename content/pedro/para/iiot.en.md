---
familia: "iiot"
titulo: "Industrial IoT"
por_que_eu:
  - "From sensor to database, on a real machine: ESP32 firmware from v1.0 (Feb 3, 2026) to v1.9 in validation, MQTT broker (Mosquitto) on my own server, TypeScript MQTT connector into Postgres (the old Python collector is legacy) and a live plant view, with the interface public since Dec 8, 2026."
  - "I measured and improved without changing the target: machine-card p95 from 400–480 ms to 155–222 ms (155, 142 and 159 ms in the second round)."
  - "I report the field failure: undercounting and boot loops after days of operation, which the bench test did not catch; v1.9 flashed on Nov 18, 2026 and in validation."
requisitos:
  - requisito: "MQTT"
    cobertura: "forte"
    evidencias: ["pulse-broker-mqtt-firmware-v1-6", "pulse-firmware-v1-8", "pulse-coletor-mqtt-postgres", "pulse-v1-0-0"]
  - requisito: "SQL and databases"
    cobertura: "forte"
    evidencias: ["pulse-v1-0-0", "pulse-cadastro-maquinas-auditoria", "sgi-estoque-ledger"]
  - requisito: "DevOps for OT: containers and Linux"
    cobertura: "forte"
    evidencias: ["pulse-coletor-mqtt-postgres", "pulse-v1-0-0", "pulse-broker-mqtt-firmware-v1-6"]
  - requisito: "Embedded firmware (ESP32, FreeRTOS, flash buffer)"
    cobertura: "forte"
    evidencias: ["pulse-firmware-v1-2-freertos", "pulse-firmware-v1-5-buffer-flash", "pulse-firmware-v1-8"]
  - requisito: "IIoT platforms and SCADA"
    cobertura: "parcial"
    evidencias: ["pulse-v1-0-0"]
  - requisito: "Python"
    cobertura: "parcial"
    evidencias: ["pulse-coletor-mqtt-postgres"]
  - requisito: "Time-series databases and historians"
    cobertura: "parcial"
    evidencias: ["pulse-v1-0-0"]
  - requisito: "MES and Unified Namespace"
    cobertura: "parcial"
    evidencias: ["pulse-read-model-p95", "pulse-rodadas-v1-1-a-v1-2-2"]
  - requisito: "English (upper-intermediate)"
    cobertura: "parcial"
    evidencias: ["formacao-ingles-intermediario-avancado"]
  - requisito: "Managed cloud, especially AWS"
    cobertura: "lacuna"
    evidencias: []
cases: ["pulse-iot-industrial", "agentes-ia-operacao", "gestao-aquisicao-relayout"]
---

Industrial IoT is where my work goes deepest: I know the machine, the sensor, the operator and the database, because all four are in the same factory. The list above shows what I have done in each part, with the evidence; the dashboard count only holds once checked by hand on the floor.

Safety comes before measuring: on May 25, 2026 I reorganized the control panel of an old machine, following NR-10 and NR-12 principles. It is not a formal report or a certification.

## Current limits

- Counting: firmware v1.9 is in validation; counting by hand and comparing with the database is still needed to close the check.
- SCADA, historian and Unified Namespace: Pulse is not yet described in that vocabulary or integrated with a SCADA.
- Cloud: the collector runs on my own server, with no managed cloud.
- Python: I use it in specific pieces; the systems' main language is TypeScript.
