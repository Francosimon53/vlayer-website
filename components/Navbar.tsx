'use client';

import { useState } from 'react';
import Link from 'next/link';

const MENUS = {
  'crash-test': {
    links: [
      { name: 'How it works', href: '/#how' },
      { name: 'Results', href: '/crash-test' },
      { name: 'Sample report', href: '/crash-test/sample-report' },
      { name: 'HIPAA scanner', href: '/scanner' },
    ],
    action: { name: 'Ask for a test', href: '/#ask' },
  },
  scanner: {
    links: [
      { name: 'Crash tests', href: '/' },
      { name: 'Scanner', href: '/scanner' },
      { name: 'Pricing', href: '/scanner#pricing' },
      { name: 'Blog', href: '/blog' },
      { name: 'Playground', href: 'https://play.vlayer.app' },
      { name: 'Docs', href: 'https://docs.vlayer.app' },
      { name: 'GitHub', href: 'https://github.com/Francosimon53/verification-layer' },
    ],
    action: { name: 'Get Started', href: '/scanner#get-started' },
  },
} as const;

const button =
  'inline-flex min-h-11 items-center justify-center rounded-[4px] bg-[#0066CC] px-5 font-bold text-white transition-colors hover:bg-[#0052A3]';

/** vlayer sells two things, and each has its own menu. */
export default function Navbar({ product = 'scanner' }: { product?: keyof typeof MENUS }) {
  const [open, setOpen] = useState(false);
  const { links, action } = MENUS[product];
  const close = () => setOpen(false);

  return (
    <nav aria-label="Main" className="fixed top-0 right-0 left-0 z-50 border-b border-[#cfd8e2] bg-white print:hidden">
      <div className="mx-auto max-w-[76rem] px-5 sm:px-8">
        <div className="flex h-16 items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0066CC] text-lg font-bold text-white"
            >
              V
            </span>
            <span className="text-xl font-bold text-black">vlayer</span>
          </Link>

          <div className="hidden items-center gap-7 lg:flex">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-gray-700 underline-offset-4 transition-colors hover:text-black hover:underline"
              >
                {link.name}
              </Link>
            ))}
            <Link href={action.href} className={button}>
              {action.name}
            </Link>
          </div>

          <button
            type="button"
            className="-mr-2 flex h-11 w-11 items-center justify-center lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            <svg aria-hidden="true" className="h-6 w-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeWidth={2}
                d={open ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
              />
            </svg>
          </button>
        </div>

        {open && (
          <div className="flex flex-col border-t border-[#cfd8e2] py-3 lg:hidden">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={close}
                className="flex min-h-11 items-center text-lg text-gray-800"
              >
                {link.name}
              </Link>
            ))}
            <Link href={action.href} onClick={close} className={`${button} mt-3`}>
              {action.name}
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
