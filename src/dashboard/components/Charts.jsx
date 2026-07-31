"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  LineChart,
  Bar,
  Cell,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = { indigo: "#232C46", thread: "#3B4C7A", rust: "#A6432B", mustard: "#C99A3B" };
const fmtUSD = (v) => `$${Number(v).toLocaleString("es-EC", { maximumFractionDigits: 0 })}`;

const tooltipStyle = {
  background: "#FAF7EF",
  border: "1px solid rgba(35,44,70,0.15)",
  borderRadius: 2,
  fontFamily: "var(--font-mono)",
  fontSize: 12,
};

const axisTick = { fontFamily: "var(--font-mono)", fontSize: 11 };

export function CashFlowChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(35,44,70,0.12)" />
        <XAxis dataKey="anio" tickFormatter={(v) => `Año ${v}`} tick={axisTick} />
        <YAxis tickFormatter={fmtUSD} tick={axisTick} width={80} />
        <Tooltip formatter={fmtUSD} contentStyle={tooltipStyle} />
        <Legend />
        <Bar dataKey="ebitda" name="EBITDA" fill={COLORS.mustard} radius={[2, 2, 0, 0]} />
        <Line type="monotone" dataKey="flujo_caja_libre" name="Flujo de caja libre" stroke={COLORS.rust} strokeWidth={3} dot={{ r: 4 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function RevenueBreakdownChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(35,44,70,0.12)" />
        <XAxis dataKey="anio" tickFormatter={(v) => `Año ${v}`} tick={axisTick} />
        <YAxis tickFormatter={fmtUSD} tick={axisTick} width={80} />
        <Tooltip formatter={fmtUSD} contentStyle={tooltipStyle} />
        <Legend />
        <Bar dataKey="venta_nacional" name="Venta nacional artesanal" stackId="a" fill={COLORS.thread} />
        <Bar dataKey="exportacion" name="Exportación" stackId="a" fill={COLORS.rust} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ScenarioChart({ data }) {
  const rows = [
    { escenario: "Pesimista", VAN: data.pesimista.van },
    { escenario: "Base", VAN: data.base.van },
    { escenario: "Optimista", VAN: data.optimista.van },
  ];
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={rows} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(35,44,70,0.12)" />
        <XAxis dataKey="escenario" tick={axisTick} />
        <YAxis tickFormatter={fmtUSD} tick={axisTick} width={80} />
        <Tooltip formatter={fmtUSD} contentStyle={tooltipStyle} />
        <Bar dataKey="VAN" radius={[2, 2, 0, 0]}>
          {rows.map((r, i) => (
            <Cell key={i} fill={r.VAN >= 0 ? COLORS.thread : COLORS.rust} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SensitivityChart({ dataVentas, dataFx }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(35,44,70,0.12)" />
        <XAxis
          dataKey="variacion_pct"
          type="number"
          domain={["dataMin", "dataMax"]}
          tickFormatter={(v) => `${v}%`}
          tick={axisTick}
          allowDuplicatedCategory={false}
        />
        <YAxis tickFormatter={fmtUSD} tick={axisTick} width={80} />
        <Tooltip formatter={fmtUSD} labelFormatter={(v) => `Variación ${v}%`} contentStyle={tooltipStyle} />
        <Legend />
        <Line data={dataVentas} dataKey="van" name="VAN vs. ventas totales" stroke={COLORS.thread} strokeWidth={2.5} dot={false} />
        <Line data={dataFx} dataKey="van" name="VAN vs. tipo de cambio de exportación" stroke={COLORS.rust} strokeWidth={2.5} dot={false} strokeDasharray="4 3" />
      </LineChart>
    </ResponsiveContainer>
  );
}
