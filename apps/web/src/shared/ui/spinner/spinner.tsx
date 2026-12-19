export function Spinner() {
  return (
    <span
      aria-hidden="true"
      className={`size-icon-small shrink-0 rounded-full border-2 border-e-transparent motion-safe:animate-spin`}
    />
  );
}
