import Icon from './Icon.jsx';

export default function StatCard({ label, value, hint, tone = 'success', spark, icon }) {
  const warning = tone === 'warning';
  const showTrend = !warning && /\+/.test(hint || '');

  return (
    <article className="rounded-[22px] border border-line bg-white p-5 shadow-[0_10px_28px_rgba(20,40,65,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#d5dcf0] hover:shadow-[0_16px_36px_rgba(70,84,217,0.08)]">
      <div className="flex items-center gap-3">
        {icon ? (
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
              warning ? 'bg-warning-soft text-warning' : 'bg-brand-soft text-brand'
            }`}
          >
            <Icon name={icon} className="h-4 w-4" />
          </span>
        ) : null}
        <p className="text-sm font-medium text-muted">{label}</p>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <p className="text-[32px] leading-none font-semibold tracking-tight text-ink">{value}</p>
        {spark ? <div className="shrink-0 pb-0.5">{spark}</div> : null}
      </div>
      {hint ? (
        <span
          className={`mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
            warning ? 'bg-warning-soft text-warning' : 'bg-success-soft text-success'
          }`}
        >
          {showTrend ? <Icon name="trend" className="h-3.5 w-3.5" /> : null}
          {hint}
        </span>
      ) : null}
    </article>
  );
}
