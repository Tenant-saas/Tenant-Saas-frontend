export default function IdCheckboxList({ label, items = [], value = [], onChange, emptyLabel = 'No records available yet.' }) {
  function toggle(id) {
    const next = value.includes(id) ? value.filter((item) => item !== id) : [...value, id];
    onChange?.(next);
  }

  return (
    <fieldset>
      {label ? <legend className="mb-1.5 text-sm font-medium text-ink">{label}</legend> : null}
      <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl border border-line bg-canvas/60 p-3">
        {items.length ? (
          items.map((item) => {
            const id = String(item.id);
            return (
              <label key={id} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-line accent-brand"
                  checked={value.includes(id)}
                  onChange={() => toggle(id)}
                />
                <span className="font-medium">{item.name}</span>
                {item.code ? <span className="text-xs text-muted">{item.code}</span> : null}
              </label>
            );
          })
        ) : (
          <p className="text-sm text-muted">{emptyLabel}</p>
        )}
      </div>
    </fieldset>
  );
}
