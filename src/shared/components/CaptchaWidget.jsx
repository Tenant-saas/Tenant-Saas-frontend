import { useEffect, useRef, useState } from 'react';
import { removeTurnstile, renderTurnstile } from '../utils/turnstile.js';

export default function CaptchaWidget({ resetKey = 0, onChange, onError }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const onErrorRef = useRef(onError);
  const [status, setStatus] = useState('loading');

  onChangeRef.current = onChange;
  onErrorRef.current = onError;

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return undefined;

    setStatus('loading');
    onChangeRef.current?.('');

    renderTurnstile(container, {
      onChange: (token) => {
        if (!cancelled) onChangeRef.current?.(token || '');
      },
      onError: (error) => {
        if (cancelled) return;
        setStatus('error');
        onErrorRef.current?.(error);
      },
    })
      .then((widgetId) => {
        if (cancelled) {
          removeTurnstile(widgetId);
          return;
        }
        widgetIdRef.current = widgetId;
        setStatus('ready');
      })
      .catch((error) => {
        if (cancelled) return;
        setStatus('error');
        onErrorRef.current?.(error);
      });

    return () => {
      cancelled = true;
      removeTurnstile(widgetIdRef.current);
      widgetIdRef.current = null;
    };
  }, [resetKey]);

  return (
    <div className="rounded-xl border border-line bg-white px-3 py-3">
      <p className="text-sm font-medium text-ink">CAPTCHA verification required</p>
      <p className="mt-1 text-xs text-muted">Complete this check to continue signing in.</p>
      <div ref={containerRef} className="mt-3 flex min-h-[65px] justify-center" />
      {status === 'loading' ? <p className="mt-2 text-xs text-muted">Loading CAPTCHA…</p> : null}
      {status === 'error' ? <p className="mt-2 text-xs text-red-500">CAPTCHA could not be loaded. Refresh and try again.</p> : null}
    </div>
  );
}
