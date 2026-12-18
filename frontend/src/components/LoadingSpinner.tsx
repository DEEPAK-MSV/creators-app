import { useLoading } from '../lib/loading';
import './LoadingSpinner.css';

export default function LoadingSpinner() {
  return useLoading() ? <SpinnerOverlay /> : null;
}

export function SpinnerOverlay() {
  return (
    <div
      role="status"
      className="fixed inset-0 z-50 grid cursor-wait place-items-center bg-black/10"
    >
      <div
        className="flex items-center gap-3 rounded-full bg-white px-5 py-3
          text-sm font-semibold text-(--accent-dark) shadow-lg"
      >
        <span
          aria-hidden="true"
          className="size-6 animate-spin rounded-full border-3 border-solid
            border-(--accent) border-t-(--accent-dark) motion-reduce:animate-none"
        />
        Loading…
      </div>
    </div>
  );
}
