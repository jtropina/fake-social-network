/** Four empty lines, as high as the lines of the text */
export function PostTextSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid max-w-[62ch] gap-8 py-4 *:h-16 *:rounded-control *:bg-background-hover motion-safe:animate-pulse"
    >
      <span />
      <span />
      <span />
      <span className="w-1/2" />
    </div>
  );
}
