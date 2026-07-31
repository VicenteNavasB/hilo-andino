# Diccionario de datos — Hilo Andino

> "Hilo Andino" es una marca **ficticia** creada con fines académicos,
> inspirada en la industria textil ecuatoriana y en iniciativas de comercio
> directo con artesanos. Como la marca no existe, los parámetros operativos
> son supuestos declarados; los parámetros de mercado deben verificarse
> contra fuentes reales antes del informe final.

| Variable | Descripción | Unidad | Valor usado | Estado | Fuente / justificación |
|---|---|---|---|---|---|
| `inversion_inicial.maquinaria_textil_semindustrial` | Nueva maquinaria para escalar de producción artesanal a semi-industrial | USD | 50,000 | Supuesto | Estimado por comparación con proyectos de modernización textil de pequeña escala; **verificar** con cotizaciones reales |
| `inversion_inicial.certificacion_organica_comercio_justo` | Certificación orgánica y de comercio justo | USD | 7,000 | Supuesto | Referencia de costos de certificadoras internacionales |
| `inversion_inicial.showroom_y_marca_exportadora` | Showroom y desarrollo de marca para mercados de exportación | USD | 8,000 | Supuesto | Estimado |
| `inversion_inicial.capital_de_trabajo_inicial` | Capital de trabajo inicial | USD | 15,000 | Supuesto | Estimado |
| `ingresos.venta_nacional_artesanal.anio1_unidades` | Unidades vendidas en el mercado nacional, año 1 | unidades | 2,500 | Supuesto | Estimado según capacidad artesanal actual |
| `ingresos.venta_nacional_artesanal.precio_unidad` | Precio de venta nacional | USD/unidad | 35 | Supuesto | Comparable con prendas artesanales de origen en Ecuador |
| `ingresos.exportacion.anio1_unidades` | Unidades exportadas, año 1 | unidades | 800 | Supuesto | Estimado según capacidad inicial de exportación |
| `ingresos.exportacion.precio_fob_unidad` | Precio FOB de exportación | USD/unidad | 48 | **Parcialmente verificado** | El valor FOB promedio de "prendas de vestir y fibras textiles" ecuatorianas fue de $25,407/TM en 2024 (BCE, vía Revista Gestión). Se ajusta a $48/unidad como prima defendible por tratarse de un producto de nicho (orgánico, comercio justo). **Pendiente:** confirmar con cotizaciones directas de compradores en el mercado de destino |
| `costos.costos_variables_pct_ingresos` | Costos variables (materia prima + mano de obra) como % de ingresos | % | 48% | Supuesto | Estimado para manufactura textil semi-industrial |
| `costos.costos_fijos_anuales` | Costos fijos anuales (nómina, administración, showroom) | USD | 32,000 | Supuesto | Estimado |
| `financiamiento.opcion_a_credito_bancario.tasa_nominal_anual` | Tasa de crédito bancario para maquinaria | % anual | 9.34% | **Verificado** | Tasa activa referencial "Productivo PYMES", Banco Central del Ecuador, julio 2026 |
| `costo_patrimonio_capm.tasa_libre_riesgo` | Tasa libre de riesgo (CAPM) | % | 4.3% | **Verificado** | Rendimiento del bono del Tesoro de EE.UU. a 10 años, rango 3.95%–4.49% durante 2026; se usa el punto medio |
| `costo_patrimonio_capm.beta_sector_textil_moda` | Beta del sector textil/moda (consumo discrecional) | — | 1.05 | Supuesto | Referencia de betas sectoriales publicadas para consumo discrecional/textil |
| `costo_patrimonio_capm.prima_mercado` | Prima de riesgo de mercado | % | 6.5% | Supuesto | Rango típico usado en valoración para mercados emergentes |
| `multiplos_comparables_ev_ebitda` | Múltiplo EV/EBITDA de referencia | x | 6.0 | Supuesto | Referencia de textil/moda sostenible de nicho; verificar con transacciones comparables reales |
| `impuesto_renta` | Tasa de impuesto a la renta | % | 25% | Real | Tasa general de impuesto a la renta para sociedades en Ecuador; verificar vigencia con el SRI |

## Sobre la sensibilidad al tipo de cambio

El modelo simula variaciones en el ingreso de exportación mediante el
parámetro `export_price_multiplier` en `src/models/financial_model.py`, que
representa el efecto combinado de variaciones del tipo de cambio del país
de destino y/o del precio negociado en dólares. Es una simplificación
declarada: un modelo cambiario completo requeriría datos de la canasta de
monedas de los mercados de destino específicos, fuera del alcance de este
proyecto académico.

## Reglas de uso

1. Toda variable marcada **Verificar** debe contrastarse con una fuente
   pública antes de presentarse como definitiva.
2. Los cambios de supuestos se hacen en `src/models/financial_model.py`, no
   directamente en `data/processed/financials.json`.
