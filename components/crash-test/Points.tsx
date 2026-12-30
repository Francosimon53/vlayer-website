import type { ReactNode } from 'react';

export interface Point {
  title: string;
  body: ReactNode;
}

export function Points({ items }: { items: readonly Point[] }) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.title} className="text-lg leading-relaxed">
          <strong className="text-black">{item.title}</strong> {item.body}
        </li>
      ))}
    </ul>
  );
}
