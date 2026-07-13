export default function Spinner({ sizeClass = 'text-4xl', label = 'Loading' }) {
  return (
    <span className={`material-symbols-outlined animate-spin text-primary ${sizeClass}`} role="status" aria-label={label}>
      progress_activity
    </span>
  );
}
