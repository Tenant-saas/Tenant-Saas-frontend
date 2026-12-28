function visibleConstraint(constraint) {
  if (!constraint) return '';
  if (/\/api\/|https?:\/\//i.test(constraint)) return '';
  return constraint;
}

export default function WorkflowBanner({ workflow, constraint, flowStep }) {
  const note = visibleConstraint(constraint);
  if (!workflow && !note) return null;
  return (
    <div className="rounded-2xl border border-[#dce6ff] bg-[#f6f8fd] px-5 py-4">
      <p className="text-[11px] font-semibold tracking-[0.16em] text-brand">
        WORKFLOW{flowStep ? `  /  ${flowStep}` : ''}
      </p>
      {workflow ? <p className="mt-2 text-sm font-medium text-ink">{workflow}</p> : null}
      {note ? <p className="mt-1 text-sm text-muted">{note}</p> : null}
    </div>
  );
}
