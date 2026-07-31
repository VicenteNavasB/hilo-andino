import data from "../data/processed/financials.json";
import Section from "../src/dashboard/components/Section";
import Kpi from "../src/dashboard/components/Kpi";
import {
  CashFlowChart,
  RevenueBreakdownChart,
  ScenarioChart,
  SensitivityChart,
} from "../src/dashboard/components/Charts";
import { FinancingTable, RatiosTable, RisksTable } from "../src/dashboard/components/Tables";

const fmtUSD = (v) => `$${Number(v).toLocaleString("es-EC", { maximumFractionDigits: 0 })}`;

export default function Page() {
  const chosen = data.opcion_recomendada_preliminar;
  const chosenResult = data.opciones_financiamiento[chosen];
  const dcf = data.valoracion.flujo_caja_descontado;
  const mult = data.valoracion.multiplos_comparables;
  const pctExport = Math.round(data.pct_ingresos_exportacion_anio5 * 100);

  return (
    <main className="max-w-6xl mx-auto px-6 md:px-10">
      {/* HERO */}
      <header className="pt-14 pb-10">
        <span className="label text-rust">Proyecto integrador · Finanzas corporativas e ingeniería económica</span>
        <h1 className="font-display text-4xl md:text-6xl leading-[1.05] mt-3 text-indigo">
          Hilo Andino
        </h1>
        <p className="mt-5 max-w-2xl text-indigo/75 text-lg">
          Marca de moda sostenible que produce y exporta prendas de lana y
          algodón orgánico elaboradas por artesanos locales. Emprendimiento
          ficticio inspirado en la industria textil ecuatoriana. Este
          dashboard resume la evaluación económica y financiera de escalar
          la producción hacia exportación.
        </p>
        <div className="mt-6 bg-panel border border-indigo/10 rounded-sm p-5 max-w-3xl">
          <span className="label text-indigo/45">Pregunta del desafío</span>
          <p className="font-display text-xl mt-1 text-indigo">
            ¿Es económica y financieramente viable escalar la producción de
            Hilo Andino hacia exportación mediante la incorporación de nueva
            maquinaria textil semi-industrial, financiada con crédito
            bancario, frente a capital propio o un esquema mixto?
          </p>
        </div>
      </header>

      {/* KPIs */}
      <Section n="01" title="Indicadores clave">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Kpi label="VAN (5 años)" value={fmtUSD(chosenResult.van)} tone="thread" hint={`WACC ${(chosenResult.wacc.wacc * 100).toFixed(2)}%`} />
          <Kpi label="TIR" value={`${chosenResult.tir_pct}%`} tone="rust" hint="vs. WACC como tasa de corte" />
          <Kpi label="Relación B/C" value={chosenResult.relacion_beneficio_costo} tone="mustard" />
          <Kpi label="% ingresos por exportación" value={`${pctExport}%`} hint="Proyectado al año 5" />
        </div>
      </Section>

      {/* Flujo de caja */}
      <Section n="02" title="Flujo de caja proyectado" subtitle="EBITDA y flujo de caja libre a 5 años, alternativa de crédito bancario.">
        <CashFlowChart data={data.flujo_de_caja_libre} />
      </Section>

      {/* Ingresos */}
      <Section n="03" title="Ingresos por línea de negocio" subtitle="Venta nacional artesanal vs. exportación; la exportación gana peso progresivamente.">
        <RevenueBreakdownChart data={data.flujo_de_ingresos} />
      </Section>

      {/* Financiamiento */}
      <Section n="04" title="Alternativas de financiamiento" subtitle="Comparación de crédito bancario, capital propio y esquema mixto, cada uno con su propio WACC.">
        <FinancingTable opciones={data.opciones_financiamiento} recomendada={chosen} />
      </Section>

      {/* Escenarios y sensibilidad */}
      <Section n="05" title="Escenarios y análisis de sensibilidad" subtitle="El VAN se recalcula bajo escenarios pesimista, base y optimista, ante variaciones en ventas y ante variaciones del tipo de cambio de exportación.">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <p className="label text-indigo/45 mb-2">Escenarios</p>
            <ScenarioChart data={data.escenarios} />
          </div>
          <div>
            <p className="label text-indigo/45 mb-2">Sensibilidad del VAN</p>
            <SensitivityChart dataVentas={data.sensibilidad_ventas} dataFx={data.sensibilidad_tipo_cambio_exportacion} />
          </div>
        </div>
        <p className="mt-4 text-sm text-indigo/70 thread-number">
          Punto de equilibrio en ingresos: {fmtUSD(data.punto_equilibrio_ingresos_anuales)} / año
        </p>
      </Section>

      {/* Razones financieras */}
      <Section n="06" title="Razones financieras y sistema DuPont" subtitle="Estimadas sobre el balance proyectado al año 5.">
        <RatiosTable dupont={data.razones_financieras.dupont} liquidez={data.razones_financieras.liquidez_endeudamiento} />
      </Section>

      {/* Valoración */}
      <Section n="07" title="Valoración de la empresa" subtitle="Método principal (flujo de caja descontado) y método de contraste (múltiplos comparables de textil/moda sostenible de nicho).">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-panel border border-indigo/10 rounded-sm p-5">
            <p className="label text-indigo/45 mb-3">Flujo de caja descontado</p>
            <p className="thread-number text-3xl text-thread font-semibold">{fmtUSD(dcf.valor_empresa_dcf)}</p>
            <p className="text-sm text-indigo/55 mt-2">
              VP flujos explícitos: {fmtUSD(dcf.van_flujos_explicitos)} · VP valor terminal: {fmtUSD(dcf.vp_valor_terminal)}
            </p>
          </div>
          <div className="bg-panel border border-indigo/10 rounded-sm p-5">
            <p className="label text-indigo/45 mb-3">Múltiplos comparables</p>
            <p className="thread-number text-3xl text-rust font-semibold">{fmtUSD(mult.valor_empresa_multiplos)}</p>
            <p className="text-sm text-indigo/55 mt-2">
              EBITDA de referencia: {fmtUSD(mult.ebitda_referencia)} · Múltiplo EV/EBITDA: {mult.multiplo_ev_ebitda}x
            </p>
          </div>
        </div>
      </Section>

      {/* Riesgos */}
      <Section n="08" title="Principales riesgos" subtitle="Matriz de riesgos económicos, cambiarios y operativos identificados.">
        <RisksTable />
      </Section>

      {/* Recomendación */}
      <Section n="09" title="Recomendación final">
        <div className="bg-indigo text-wool rounded-sm p-6 md:p-8">
          <p className="font-display text-2xl mb-3">
            Se recomienda proceder con la inversión financiada mediante crédito bancario.
          </p>
          <p className="text-wool/80 max-w-3xl">
            Con un VAN positivo de {fmtUSD(chosenResult.van)} y una TIR de {chosenResult.tir_pct}%,
            muy por encima del WACC de {(chosenResult.wacc.wacc * 100).toFixed(2)}%, la
            inversión en semi-industrialización crea valor incluso en el escenario
            pesimista. El riesgo principal no es la rentabilidad del proyecto sino
            la exposición cambiaria: a medida que la exportación gana peso en los
            ingresos (proyectado en {pctExport}% al año 5), una apreciación del dólar
            frente a las divisas de los mercados de destino puede erosionar el margen;
            se recomienda cubrir parcialmente esa exposición o diversificar mercados
            de exportación.
          </p>
        </div>
      </Section>

      {/* Fuentes */}
      <footer className="border-t border-indigo/15 py-8 mt-4 text-sm text-indigo/60">
        <p className="label text-indigo/40 mb-2">Fuentes de información</p>
        <ul className="space-y-1">
          <li>Banco Central del Ecuador — tasas de referencia e indicadores macroeconómicos.</li>
          <li>Instituto Nacional de Estadística y Censos (INEC) — estadísticas del sector textil.</li>
          <li>Pro Ecuador — estadísticas y condiciones de exportación textil.</li>
          <li className="text-rust">{data.meta.nota}</li>
        </ul>
        <p className="mt-4 thread-number">Fecha de actualización: {data.meta.fecha_actualizacion}</p>
      </footer>
    </main>
  );
}
