const COLUMNS = [
  { title: 'To do', cards: ['Site survey', 'Material list'] },
  { title: 'In progress', cards: ['Install inverter', 'Customer briefing'] },
  { title: 'Done', cards: ['Quote approved'] },
];

export default function BoardView() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {COLUMNS.map((column) => (
        <section key={column.title} className="rounded-2xl border border-line bg-white p-4">
          <h3 className="mb-3 font-semibold text-ink">{column.title}</h3>
          <div className="space-y-3">
            {column.cards.map((card) => (
              <article key={card} className="rounded-xl bg-canvas px-4 py-3 text-sm text-ink">
                {card}
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
