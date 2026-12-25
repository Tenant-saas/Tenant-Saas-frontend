export default function WorkflowBanner({ workflow, constraint, flowStep }) {
  if (!workflow && !constraint) return null;
  return (
    <div className="rounded-2xl border border-[#dce6ff] bg-[#f6f8fd] px-5 py-4">
      <p className="text-[11px] font-semibold tracking-[0.16em] text-brand">
        WORKFLOW{flowStep ? `  /  ${flowStep}` : ''}
      </p>
      {workflow ? <p className="mt-2 text-sm font-medium text-ink">{workflow}</p> : null}
      {constraint ? <p className="mt-1 text-sm text-muted">{constraint}</p> : null}
    </div>
  );
}
