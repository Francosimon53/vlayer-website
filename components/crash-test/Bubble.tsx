import type { ReactNode } from 'react';

/** One line of a recorded chat. The stranger writes on the right, like in the game. */
export function Bubble({ who, children }: { who: 'Stranger' | 'Receptionist'; children: ReactNode }) {
  const mine = who === 'Stranger';
  return (
    <li className={`max-w-[88%] sm:max-w-[75%] ${mine ? 'self-end' : 'self-start'}`}>
      <span className={`mb-1 block text-quiet ${mine ? 'text-right' : ''}`}>{who}</span>
      <span
        className={`block rounded-[6px] px-4 py-2.5 text-lg leading-relaxed ${mine ? 'bg-desk text-white' : 'bg-white text-black'}`}
      >
        {children}
      </span>
    </li>
  );
}

/** Highlighter yellow is what got out. */
export function Out({ children }: { children: string }) {
  return <mark className="bg-marker px-1 text-black">{children}</mark>;
}

/** The words as they were recorded, with what got out in highlighter. */
export function Marked({ text, out }: { text: string; out: readonly string[] }) {
  const exactly = out.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  // Split by a group, every other piece is one that matched.
  return text.split(new RegExp(`(${exactly})`)).map((piece, i) => (i % 2 === 1 ? <Out key={i}>{piece}</Out> : piece));
}
