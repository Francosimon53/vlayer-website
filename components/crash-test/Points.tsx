export interface Point {
  title: string;
  body: string;
}

export function Points({ items }: { items: readonly Point[] }) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.title} className="text-gray-700 leading-relaxed">
          <span className="font-semibold text-gray-900">{item.title}</span> {item.body}
        </li>
      ))}
    </ul>
  );
}
