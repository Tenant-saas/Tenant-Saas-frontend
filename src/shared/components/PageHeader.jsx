import Button from './Button.jsx';

export default function PageHeader({ title, subtitle, cta, onCta, secondaryCta, onSecondaryCta }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">{title}</h1>
        {subtitle ? <p className="mt-2 text-sm text-muted">{subtitle}</p> : null}
      </div>
      {cta || secondaryCta ? (
        <div className="flex flex-wrap items-center gap-3 self-start">
          {secondaryCta ? (
            <Button variant="secondary" onClick={onSecondaryCta}>
              {secondaryCta}
            </Button>
          ) : null}
          {cta ? <Button onClick={onCta}>{cta}</Button> : null}
        </div>
      ) : null}
    </div>
  );
}
