# AGENTS.md — Sistema multiagente de "Hilo Andino"

## 1. Objetivo general del sistema multiagente

Coordinar agentes especializados (ejecutados con **Claude Code** en Visual
Studio Code) para responder al desafío: ¿conviene escalar "Hilo Andino"
hacia exportación mediante nueva maquinaria textil semi-industrial,
financiada con crédito bancario, capital propio o un esquema mixto?

El **agente coordinador** dirige la secuencia; el **agente de riesgo y
auditoría** revisa el trabajo de los demás antes de considerarlo final. El
estudiante valida cada entrega y decide, en particular, cómo gestionar el
riesgo cambiario que identifica el modelo.

## 2. Función de cada agente

| Agente | Carpeta/archivo | Responsabilidad | Entradas | Producto esperado |
|---|---|---|---|---|
| Coordinador | `agents/coordinador.md` | Divide el problema, asigna tareas, verifica integración | Enunciado, AGENTS.md | Plan de trabajo y bitácora |
| Investigación económica | `agents/investigador_economico.md` | Entorno macro y sectorial (textil, exportación, comercio directo con artesanos) | Fuentes públicas | Sección de contexto del informe |
| Datos | `agents/analista_datos.md` | Documenta y valida supuestos | Supuestos del modelo | `data/diccionario_datos.md` |
| Financiero | `agents/analista_financiero.md` | Flujo de caja, razones financieras, WACC | `data/processed/financials.json` | Sección financiera del informe |
| Ingeniería económica | `agents/ingenieria_economica.md` | VAN, TIR, B/C, recuperación, escenarios, sensibilidad (incluye tipo de cambio) | Flujo de caja libre | Tablas y recomendación de inversión |
| Valoración | `agents/valoracion.md` | DCF y múltiplos comparables | Flujo de caja libre, EBITDA | Sección de valoración |
| Riesgo y auditoría | `agents/auditor_riesgos.md` | Revisa fórmulas y supuestos, matriz de riesgos | Todos los productos anteriores | `evidence/auditoria.md` |
| Visualización | `agents/visualizacion.md` | Construye y verifica el dashboard | `data/processed/financials.json` | `app/`, `src/dashboard/` |

## 3. Secuencia de trabajo

1. Coordinador desglosa el desafío en las 8 tareas y las registra en
   `evidence/registro_tareas.md`.
2. Investigación económica y Datos trabajan en paralelo sobre contexto
   sectorial y diccionario de datos.
3. Financiero e Ingeniería económica ejecutan
   `src/models/financial_model.py`, incluyendo el análisis de sensibilidad
   al tipo de cambio de exportación.
4. Valoración calcula DCF y múltiplos a partir del flujo de caja auditado.
5. Auditoría revisa el modelo completo, en particular la lógica de
   sensibilidad cambiaria (`export_price_multiplier` en el código).
6. Visualización construye el dashboard.
7. Coordinador cierra el ciclo verificando consistencia entre informe,
   dashboard y evidencia.

## 4. Forma de comunicación entre agentes

- Comunicación asincrónica vía archivos del repositorio.
- `data/processed/financials.json` es el contrato de datos entre el
  análisis financiero/de ingeniería económica y el dashboard.
- El agente de auditoría documenta hallazgos en `evidence/auditoria.md`.

## 5. Reglas para validar información

- Todo supuesto de mercado (tasa de crédito, precios de exportación, beta
  sectorial) debe marcarse en `data/diccionario_datos.md` y contrastarse
  con una fuente pública antes del informe final.
- Ningún agente presenta un VAN/TIR sin que auditoría lo haya revisado.
- La sensibilidad al tipo de cambio debe interpretarse explícitamente en el
  informe, no solo graficarse.

## 6. Criterios para resolver contradicciones

- Ante cifras distintas entre agentes, el coordinador pide a auditoría
  recalcular desde `financial_model.py`.
- Ante desacuerdo entre un agente y el criterio del estudiante, prevalece
  el criterio del estudiante.

## 7. Restricciones sobre fuentes, cálculos y datos

- "Hilo Andino" es una marca ficticia; no se presentan datos de empresas
  textiles reales como si fueran de esta marca.
- Todo cálculo debe ser reproducible con
  `python3 src/models/financial_model.py`.
- No se usa código con licencias incompatibles ni se reproduce contenido
  con derechos de autor de terceros.

## 8. Intervenciones y decisiones realizadas por el estudiante

Registrar en `evidence/decisiones_estudiante.md`, por ejemplo:
- Elección del sector textil/moda sostenible como base del emprendimiento
  ficticio.
- Aprobación de la alternativa de financiamiento recomendada.
- Decisión sobre cómo gestionar el riesgo cambiario identificado
  (cobertura, diversificación de mercados, o aceptación del riesgo).
