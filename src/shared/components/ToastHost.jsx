import { useToast } from '../hooks/useToast.jsx';

export default function ToastHost() {
  const { toasts, dismiss } = useToast();
  return (
    <div className="fixed right-4 top-4 z-50 flex w-80 flex-col gap-2">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => dismiss(toast.id)}
          className="rounded-xl border border-line bg-white px-4 py-3 text-left text-sm text-ink shadow-lg"
        >
          {toast.message}
        </button>
      ))}
    </div>
  );
}
