export default function Section({ n, title, subtitle, children }) {
  return (
    <section className="py-10 border-t border-indigo/15 first:border-t-0 first:pt-0">
      <div className="flex items-baseline gap-4 mb-6">
        <span className="thread-number text-thread text-sm">Hilo {n}</span>
        <h2 className="font-display text-2xl md:text-3xl text-indigo">{title}</h2>
      </div>
      {subtitle && <p className="text-indigo/70 mb-6 max-w-3xl">{subtitle}</p>}
      {children}
    </section>
  );
}
