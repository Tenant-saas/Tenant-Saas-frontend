import { useEffect, useId, useMemo, useRef, useState } from 'react';

const PAD = { top: 18, right: 22, bottom: 12, left: 42 };

function niceMax(value) {
  if (value <= 0) return 10;
  const padded = value * 1.08;
  const steps = [10, 20, 25, 40, 50, 80, 100, 150, 200, 250, 400, 500, 800, 1000];
  return steps.find((step) => step >= padded) || Math.ceil(padded / 100) * 100;
}

function buildPoints(values, max, width, height) {
  const plotWidth = width - PAD.left - PAD.right;
  const plotHeight = height - PAD.top - PAD.bottom;
  return values.map((value, index) => ({
    value,
    x: PAD.left + (index / Math.max(values.length - 1, 1)) * plotWidth,
    y: PAD.top + plotHeight - (value / max) * plotHeight,
  }));
}

function smoothPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const current = points[index];
    const next = points[index + 1];
    const midX = (current.x + next.x) / 2;
    path += ` C ${midX} ${current.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
  }
  return path;
}

function areaPath(points, height) {
  if (!points.length) return '';
  const baseline = height - PAD.bottom;
  return `${smoothPath(points)} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`;
}

export default function LineChart({
  series = [],
  secondary,
  labels = [],
  primaryLabel = 'Value',
  secondaryLabel = 'Secondary',
}) {
  const gradientId = useId().replace(/:/g, '');
  const wrapRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(null);
  const [size, setSize] = useState({ width: 640, height: 260 });
  const max = niceMax(Math.max(...series, ...(secondary || [0]), 1));

  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return undefined;

    const updateSize = () => {
      const width = Math.max(280, Math.round(node.getBoundingClientRect().width));
      setSize({ width, height: width < 480 ? 220 : 260 });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const primaryPoints = useMemo(
    () => buildPoints(series, max, size.width, size.height),
    [series, max, size],
  );
  const secondaryPoints = useMemo(
    () => (secondary ? buildPoints(secondary, max, size.width, size.height) : []),
    [secondary, max, size],
  );
  const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1].map((step) => Math.round(max * step));
  const activePrimary = activeIndex == null ? null : primaryPoints[activeIndex];
  const activeSecondary = activeIndex == null ? null : secondaryPoints[activeIndex];

  const handleMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - bounds.left) / bounds.width;
    const x = ratio * size.width;
    let nearest = 0;
    let distance = Number.POSITIVE_INFINITY;
    primaryPoints.forEach((point, index) => {
      const nextDistance = Math.abs(point.x - x);
      if (nextDistance < distance) {
        distance = nextDistance;
        nearest = index;
      }
    });
    setActiveIndex(nearest);
  };

  return (
    <div ref={wrapRef} className="relative">
      {secondary ? (
        <div className="mb-3 flex flex-wrap gap-3 text-xs font-medium">
          <span className="inline-flex items-center gap-2 text-brand">
            <span className="h-2 w-2 rounded-full bg-brand" />
            {primaryLabel}
          </span>
          <span className="inline-flex items-center gap-2 text-success">
            <span className="h-2 w-2 rounded-full bg-success" />
            {secondaryLabel}
          </span>
        </div>
      ) : null}

      <svg
        viewBox={`0 0 ${size.width} ${size.height}`}
        width="100%"
        height={size.height}
        className="block w-full"
        role="img"
        aria-label="Trend chart"
        onMouseMove={handleMove}
        onMouseLeave={() => setActiveIndex(null)}
      >
        <defs>
          <linearGradient id={`${gradientId}-primary`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#4654d9" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#4654d9" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id={`${gradientId}-secondary`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#087965" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#087965" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {ticks.map((tick) => {
          const y = PAD.top + (size.height - PAD.top - PAD.bottom) * (1 - tick / max);
          return (
            <g key={tick}>
              <line x1={PAD.left} x2={size.width - PAD.right} y1={y} y2={y} stroke="#e7eef8" />
              <text x={PAD.left - 8} y={y + 4} textAnchor="end" fill="#546a82" fontSize="11">
                {tick}
              </text>
            </g>
          );
        })}

        {secondaryPoints.length ? (
          <path d={areaPath(secondaryPoints, size.height)} fill={`url(#${gradientId}-secondary)`} />
        ) : null}
        <path d={areaPath(primaryPoints, size.height)} fill={`url(#${gradientId}-primary)`} />
        {secondaryPoints.length ? (
          <path d={smoothPath(secondaryPoints)} fill="none" stroke="#087965" strokeWidth="2.6" strokeLinecap="round" />
        ) : null}
        <path d={smoothPath(primaryPoints)} fill="none" stroke="#4654d9" strokeWidth="2.8" strokeLinecap="round" />

        {primaryPoints.map((point, index) => (
          <circle
            key={`primary-${labels[index] || index}`}
            cx={point.x}
            cy={point.y}
            r={activeIndex === index ? 5 : 3.5}
            fill="#ffffff"
            stroke="#4654d9"
            strokeWidth="2"
          />
        ))}
        {secondaryPoints.map((point, index) => (
          <circle
            key={`secondary-${labels[index] || index}`}
            cx={point.x}
            cy={point.y}
            r={activeIndex === index ? 5 : 3.5}
            fill="#ffffff"
            stroke="#087965"
            strokeWidth="2"
          />
        ))}

        {activePrimary ? (
          <line
            x1={activePrimary.x}
            x2={activePrimary.x}
            y1={PAD.top}
            y2={size.height - PAD.bottom}
            stroke="#c9d4ea"
            strokeDasharray="4 4"
          />
        ) : null}
      </svg>

      <div className="relative mt-1 h-5 text-[10px] text-muted sm:text-xs">
        {labels.map((label, index) => {
          const point = primaryPoints[index];
          if (!point) return null;
          return (
            <span
              key={label}
              className={`absolute -translate-x-1/2 ${index % 2 === 1 ? 'max-sm:hidden' : ''}`}
              style={{ left: `${(point.x / size.width) * 100}%` }}
            >
              {label}
            </span>
          );
        })}
      </div>

      {activePrimary ? (
        <div
          className="pointer-events-none absolute top-10 whitespace-nowrap rounded-xl border border-line bg-white px-3 py-2 text-xs shadow-[0_10px_24px_rgba(20,40,65,0.12)]"
          style={{
            left: `${(activePrimary.x / size.width) * 100}%`,
            transform: activePrimary.x > size.width * 0.72 ? 'translateX(-100%)' : 'translateX(8px)',
          }}
        >
          <p className="font-semibold text-ink">{labels[activeIndex] || `Point ${activeIndex + 1}`}</p>
          <p className="mt-1 text-brand">
            {primaryLabel}: {activePrimary.value}
          </p>
          {activeSecondary ? (
            <p className="text-success">
              {secondaryLabel}: {activeSecondary.value}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
