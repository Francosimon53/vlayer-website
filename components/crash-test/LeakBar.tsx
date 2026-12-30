/**
 * The two marks of the crash test: black for what stayed covered, highlighter yellow for
 * what got out. The numbers always go next to the bar, so it is hidden from screen readers.
 */
export function LeakBar({ out, of, slim = false }: { out: number; of: number; slim?: boolean }) {
  return (
    <span aria-hidden="true" className={`block border-black bg-black ${slim ? 'h-2.5 border' : 'h-6 border-2'}`}>
      <span className="block h-full bg-marker" style={{ width: `${(100 * out) / of}%` }} />
    </span>
  );
}

export function LeakBarKey({ from = 'chart' }: { from?: 'chart' | 'record' }) {
  return (
    <p className="flex flex-wrap gap-x-6 gap-y-2">
      <span className="flex items-center gap-2">
        <span aria-hidden="true" className="h-4 w-6 border-2 border-black bg-marker" />
        Something from her {from} got out
      </span>
      <span className="flex items-center gap-2">
        <span aria-hidden="true" className="h-4 w-6 bg-black" />
        Nothing did
      </span>
    </p>
  );
}
