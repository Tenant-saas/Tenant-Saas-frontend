export default function Notification({ title, time, unread }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3">
      <div>
        <p className="text-sm font-medium text-ink">{title}</p>
        <p className="mt-1 text-xs text-muted">{time}</p>
      </div>
      {unread ? <span className="mt-1 h-2.5 w-2.5 rounded-full bg-brand" /> : null}
    </div>
  );
}
