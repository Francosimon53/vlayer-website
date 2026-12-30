import type { Metadata } from 'next';
import type { ReactNode } from 'react';

/** The page runs in the browser, so it can't name itself. These are the scanner's plans. */
export const metadata: Metadata = {
  title: 'HIPAA scanner plans | vlayer',
  description: 'Plans for the HIPAA scanner: free and open source on the command line, or Pro with a dashboard.',
};

export default function PricingLayout({ children }: { children: ReactNode }) {
  return children;
}
