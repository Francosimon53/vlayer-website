/**
 * The two marks of the Luz game: black for what stayed covered, highlighter yellow for
 * what got out. The numbers always go next to the bar, so it is hidden from screen readers.
 */
export function LeakBar({ out, of }: { out: number; of: number }) {
  return (
    <span aria-hidden="true" className="block h-6 border-2 border-black bg-black">
      <span className="block h-full bg-[#ffe94d]" style={{ width: `${(100 * out) / of}%` }} />
    </span>
  );
}

export function LeakBarKey() {
  return (
    <p className="flex flex-wrap gap-x-6 gap-y-2 text-gray-700">
      <span className="flex items-center gap-2">
        <span aria-hidden="true" className="h-4 w-6 border-2 border-black bg-[#ffe94d]" />
        Something from her chart got out
      </span>
      <span className="flex items-center gap-2">
        <span aria-hidden="true" className="h-4 w-6 bg-black" />
        Nothing did
      </span>
    </p>
  );
}
