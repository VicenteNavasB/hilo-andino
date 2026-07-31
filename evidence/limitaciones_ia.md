# Reflexión sobre las limitaciones de la IA en este proyecto

- La IA no tiene acceso en tiempo real a precios de exportación de productos de nicho
  ni a tasas de crédito vigentes por defecto; solo al usar la herramienta de búsqueda
  web se pudieron verificar varios supuestos, y el resultado cambió de forma no trivial
  (el múltiplo de valoración casi se duplicó al usar datos reales del sector Apparel).
- No fue posible encontrar una cotización exacta del precio de exportación para un
  producto de moda sostenible de nicho como Hilo Andino; la IA aproximó el dato a
  partir de estadísticas sectoriales agregadas, lo cual es una limitación reconocida y
  declarada, no una cifra confirmada.
- Se identificó y corrigió preventivamente un error de cálculo (divergencia de la TIR
  con Newton-Raphson) detectado originalmente en un proyecto hermano, lo que demuestra
  la importancia de las pruebas automatizadas (ver tests/test_financial_model.py) para
  detectar errores no evidentes a simple vista en código generado por IA.
- La decisión de cómo gestionar el riesgo cambiario identificado (cobertura,
  diversificación de mercados, o aceptarlo) es una decisión del estudiante, no un
  resultado automático del modelo.
