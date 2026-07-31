# Hilo Andino

Proyecto integrador de análisis económico, financiero y de ingeniería
económica con inteligencia artificial. Emprendimiento **ficticio**: una
marca de moda sostenible que produce y exporta prendas de lana/algodón
orgánico elaboradas por artesanos locales, inspirada en la industria
textil ecuatoriana.

- **Estudiante:** Vicente G. Navas
- **Modalidad del desafío:** B — Emprendimiento
- **Pregunta del desafío:** ¿Es económica y financieramente viable escalar
  la producción de Hilo Andino hacia exportación mediante la incorporación
  de nueva maquinaria textil semi-industrial, financiada con crédito
  bancario, frente a capital propio o un esquema mixto?

## Resultado principal (adelanto)

Bajo los supuestos base, **las tres alternativas de financiamiento arrojan
VAN positivo** en 5 años (VAN entre ~$61,000 y ~$73,000 según la
alternativa), con la mejor combinación de VAN y WACC en el crédito
bancario. El riesgo principal no es de rentabilidad sino **cambiario**: a
medida que la exportación gana peso en los ingresos, una apreciación del
dólar frente a las divisas de los mercados de destino puede erosionar el
margen. El dashboard incluye un análisis de sensibilidad específico a este
riesgo.

## Estructura del repositorio

```
hilo-andino/
├── AGENTS.md
├── agents/
├── prompts/
├── evidence/
├── src/models/            # Modelo financiero (Python) — fuente de verdad
├── data/                  # Datos crudos, procesados y diccionario de datos
├── src/dashboard/         # Componentes del dashboard (Next.js)
├── app/                   # Next.js App Router
├── tests/                 # Pruebas automatizadas del modelo
├── reports/               # Informe técnico (plantilla) y anexos
├── notebooks/
└── docs/
```

## Cómo reproducir el modelo financiero

```bash
pip install -r requirements.txt --break-system-packages
python3 src/models/financial_model.py
python3 tests/test_financial_model.py
```

## Cómo correr el dashboard localmente

```bash
npm install
npm run dev
```

Abrir http://localhost:3000

## Cómo desplegar en Vercel

1. Subir este repositorio a GitHub.
2. Importar en [vercel.com](https://vercel.com) (framework: Next.js,
   detectado automáticamente).
3. Deploy — no requiere variables de entorno.
4. Tras cualquier cambio de supuestos, correr
   `python3 src/models/financial_model.py`, commitear el nuevo
   `data/processed/financials.json`, y volver a desplegar.

## Sistema multiagente

Ver [`AGENTS.md`](./AGENTS.md), [`agents/`](./agents) y
[`prompts/`](./prompts).

## Nota metodológica

Marca ficticia con fines académicos. Los parámetros de mercado (precio FOB
de exportación, tasa de crédito, beta sectorial) están marcados como
**"Verificar"** en [`data/diccionario_datos.md`](./data/diccionario_datos.md)
y deben contrastarse con fuentes reales (Banco Central del Ecuador, INEC,
Pro Ecuador) antes del informe final. El análisis de sensibilidad cambiaria
es una simplificación declarada (un multiplicador único sobre el ingreso de
exportación), no un modelo cambiario multi-moneda completo.

## Licencia

MIT — ver [LICENSE](./LICENSE).
