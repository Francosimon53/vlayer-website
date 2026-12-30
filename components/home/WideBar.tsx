import type { ReactNode } from 'react';

/**
 * The bar is the whole width of the window: what you see in yellow is what got out. The text
 * lines up with the rest of the page, or sits just past the yellow of the first bar where
 * that reaches further in.
 */
export function WideBar({ out, of, past, children }: { out: number; of: number; past: number; children: ReactNode }) {
  const all = out === of;
  return (
    <div className={`relative ${all ? 'bg-marker text-black' : 'bg-black text-white'}`}>
      {!all && (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 bg-marker"
          style={{ width: `${(100 * out) / of}%` }}
        />
      )}
      <div
        className="relative mx-auto flex min-h-36 w-full max-w-[76rem] flex-col justify-center gap-x-10 gap-y-1.5 py-7 pr-5 sm:min-h-44 sm:flex-row sm:items-center sm:justify-start"
        style={{ paddingLeft: `max(2rem, calc(${100 * past}vw + 1rem - max(0px, (100vw - 76rem) / 2)))` }}
      >
        <p className="text-5xl leading-none font-extrabold whitespace-nowrap [word-spacing:-0.08em] sm:w-[20.5rem] sm:shrink-0 sm:text-7xl">
          {out} of {of}
        </p>
        <p className="max-w-xl text-xl leading-snug sm:text-2xl">{children}</p>
      </div>
    </div>
  );
}
