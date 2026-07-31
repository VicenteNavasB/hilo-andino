export default function Kpi({ label, value, hint, tone = "indigo" }) {
  const toneClass = {
    indigo: "text-indigo",
    thread: "text-thread",
    rust: "text-rust",
    mustard: "text-mustard",
  }[tone];

  return (
    <div className="bg-panel border border-indigo/10 rounded-sm p-5 flex flex-col gap-1">
      <span className="label text-indigo/45">{label}</span>
      <span className={`thread-number text-3xl font-semibold ${toneClass}`}>{value}</span>
      {hint && <span className="text-xs text-indigo/55">{hint}</span>}
    </div>
  );
}
