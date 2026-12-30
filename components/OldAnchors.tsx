'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { whereItMoved } from '@/lib/old-anchors';

/** The part of an address after # never reaches the server, so this has to happen in the page. */
export function OldAnchors() {
  const router = useRouter();
  useEffect(() => {
    const to = whereItMoved(window.location.hash);
    if (to) router.replace(to);
  }, [router]);
  return null;
}
