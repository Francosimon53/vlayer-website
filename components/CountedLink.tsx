'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { count, type Counted } from '@/lib/events';

/** A link that counts its clicks. */
export function CountedLink({
  href,
  counts,
  className,
  children,
}: {
  href: string;
  counts: Counted;
  className?: string;
  children: ReactNode;
}) {
  const onClick = () => count(counts);
  return href.startsWith('mailto:') ? (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
