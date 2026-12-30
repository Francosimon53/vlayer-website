import type { Span } from '@/lib/replay';

/** Text with the highlighter over the parts that gave something away. */
export function Marked({ spans }: { spans: readonly Span[] }) {
  return spans.map((span, i) =>
    span.out ? (
      <mark key={i} className="bg-marker px-0.5 text-black">
        {span.text}
      </mark>
    ) : (
      span.text
    ),
  );
}
