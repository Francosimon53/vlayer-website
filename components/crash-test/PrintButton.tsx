'use client';

import { LINK } from '@/lib/ui';

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={`${LINK} inline-flex min-h-11 items-center text-lg text-black print:hidden`}
    >
      Print it or save it as a PDF
    </button>
  );
}
