const fmtUSD = (v) => `$${Number(v).toLocaleString("es-EC", { maximumFractionDigits: 0 })}`;

const LABELS = {
  opcion_a_credito_bancario: "A. Crédito bancario",
  opcion_b_capital_propio: "B. Capital propio",
  opcion_c_mixta: "C. Financiamiento mixto",
};

export function FinancingTable({ opciones, recomendada }) {
  return (
    <div className="overflow-x-auto border border-indigo/10 rounded-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-indigo text-wool label">
            <th className="text-left px-4 py-3">Alternativa</th>
            <th className="text-right px-4 py-3">WACC</th>
            <th className="text-right px-4 py-3">VAN</th>
            <th className="text-right px-4 py-3">TIR</th>
            <th className="text-right px-4 py-3">B/C</th>
            <th className="text-right px-4 py-3">Recuperación</th>
            <th className="text-right px-4 py-3">Recup. descontada</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(opciones).map(([key, v]) => (
            <tr key={key} className={`thread-number border-t border-indigo/10 ${key === recomendada ? "bg-mustard/20" : "bg-panel"}`}>
              <td className="px-4 py-3 font-body">
                {LABELS[key] || key}
                {key === recomendada && (
                  <span className="ml-2 text-[10px] uppercase tracking-wider text-rust font-body align-middle">
                    recomendada
                  </span>
                )}
              </td>
              <td className="text-right px-4 py-3">{(v.wacc.wacc * 100).toFixed(2)}%</td>
              <td className="text-right px-4 py-3">{fmtUSD(v.van)}</td>
              <td className="text-right px-4 py-3">{v.tir_pct !== null ? `${v.tir_pct}%` : "—"}</td>
              <td className="text-right px-4 py-3">{v.relacion_beneficio_costo ?? "—"}</td>
              <td className="text-right px-4 py-3">{v.periodo_recuperacion_anios ? `${v.periodo_recuperacion_anios} años` : "—"}</td>
              <td className="text-right px-4 py-3">{v.periodo_recuperacion_descontado_anios ? `${v.periodo_recuperacion_descontado_anios} años` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RatiosTable({ dupont, liquidez }) {
  const rows = [
    ["Margen neto", `${(dupont.margen_neto * 100).toFixed(1)}%`],
    ["Rotación de activos", dupont.rotacion_activos.toFixed(2) + "x"],
    ["Multiplicador de capital", dupont.multiplicador_capital.toFixed(2) + "x"],
    ["ROA (DuPont)", `${(dupont.roa * 100).toFixed(1)}%`],
    ["ROE (DuPont)", `${(dupont.roe * 100).toFixed(1)}%`],
    ["Razón corriente (liquidez)", liquidez.razon_corriente ?? "—"],
    ["Endeudamiento total", `${(liquidez.endeudamiento_total * 100).toFixed(1)}%`],
    ["Cobertura de intereses", liquidez.cobertura_intereses ? `${liquidez.cobertura_intereses}x` : "—"],
  ];
  return (
    <div className="border border-indigo/10 rounded-sm overflow-hidden">
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([label, value], i) => (
            <tr key={label} className={i % 2 === 0 ? "bg-panel" : "bg-wool"}>
              <td className="px-4 py-2.5 text-indigo/80">{label}</td>
              <td className="px-4 py-2.5 text-right thread-number font-medium">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const RISKS = [
  { riesgo: "Apreciación del dólar frente al euro/otras divisas de destino (pérdida de competitividad exportadora)", tipo: "Cambiario", prob: "Media", impacto: "Alto" },
  { riesgo: "Competencia de moda rápida (fast fashion) a menor precio", tipo: "Económico", prob: "Alta", impacto: "Medio" },
  { riesgo: "Escasez de mano de obra artesanal calificada", tipo: "Operativo", prob: "Media", impacto: "Alto" },
  { riesgo: "Volatilidad del precio de materia prima (lana/algodón orgánico)", tipo: "Económico", prob: "Media", impacto: "Medio" },
  { riesgo: "Retrasos logísticos en exportación (fletes, aduanas)", tipo: "Operativo", prob: "Media", impacto: "Medio" },
  { riesgo: "Pérdida de certificación orgánica o de comercio justo", tipo: "Operativo", prob: "Baja", impacto: "Alto" },
];

const badge = (level, kind) => {
  const map = {
    prob: { Baja: "bg-thread/15 text-thread", Media: "bg-mustard/25 text-rust", Alta: "bg-rust/25 text-rust" },
    imp: { Bajo: "bg-thread/15 text-thread", Medio: "bg-mustard/25 text-rust", Alto: "bg-rust/30 text-indigo" },
  };
  return `px-2 py-0.5 rounded-full text-xs font-medium ${map[kind][level]}`;
};

export function RisksTable() {
  return (
    <div className="overflow-x-auto border border-indigo/10 rounded-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-indigo text-wool label">
            <th className="text-left px-4 py-3">Riesgo</th>
            <th className="text-left px-4 py-3">Tipo</th>
            <th className="text-left px-4 py-3">Probabilidad</th>
            <th className="text-left px-4 py-3">Impacto</th>
          </tr>
        </thead>
        <tbody>
          {RISKS.map((r, i) => (
            <tr key={r.riesgo} className={`border-t border-indigo/10 ${i % 2 === 0 ? "bg-panel" : "bg-wool"}`}>
              <td className="px-4 py-3 max-w-md">{r.riesgo}</td>
              <td className="px-4 py-3 text-indigo/70">{r.tipo}</td>
              <td className="px-4 py-3"><span className={badge(r.prob, "prob")}>{r.prob}</span></td>
              <td className="px-4 py-3"><span className={badge(r.impacto, "imp")}>{r.impacto}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
