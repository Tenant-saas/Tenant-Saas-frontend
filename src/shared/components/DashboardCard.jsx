export default function DashboardCard({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-line bg-white p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title ? <h3 className="text-lg font-semibold text-ink">{title}</h3> : <span />}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
