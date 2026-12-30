import { WHAT_VLAYER_IS, type Section } from '@/lib/vlayer';

const EMAIL = { name: 'hello@vlayer.app', href: 'mailto:hello@vlayer.app' };

const crashTests = {
  title: 'Crash tests',
  links: [
    { name: 'How it works', href: '/#how' },
    { name: 'Results', href: '/crash-test' },
    { name: 'Sample report', href: '/crash-test/sample-report' },
    { name: 'The Luz game', href: '/luz' },
    { name: 'Ask for a test', href: '/#ask' },
  ],
};

const scanner = {
  title: 'HIPAA scanner',
  links: [
    { name: 'Overview', href: '/scanner' },
    { name: 'Pricing', href: '/scanner#pricing' },
    { name: 'For agencies', href: '/agencies' },
    { name: 'Docs', href: 'https://docs.vlayer.app' },
    { name: 'Playground', href: 'https://play.vlayer.app' },
    { name: 'Demo app', href: 'https://github.com/Francosimon53/vlayer-demo-nextjs' },
    { name: 'GitHub', href: 'https://github.com/Francosimon53/verification-layer' },
  ],
};

const FOOTERS = {
  'crash-test': {
    grid: 'lg:grid-cols-[2fr_1fr_1fr]',
    columns: [crashTests, { title: 'Contact', links: [EMAIL] }],
  },
  scanner: {
    grid: 'lg:grid-cols-[1.4fr_1fr_1fr_1fr]',
    columns: [crashTests, scanner, { title: 'vlayer', links: [{ name: 'Blog', href: '/blog' }, EMAIL] }],
  },
};

const link = 'inline-flex min-h-9 items-center underline-offset-4 hover:text-white hover:underline';

export default function Footer({ product = 'scanner' }: { product?: Section }) {
  const { grid, columns } = FOOTERS[product];

  return (
    <footer className="bg-black py-14 text-gray-300 print:hidden">
      <div className="mx-auto w-full max-w-[76rem] px-5 sm:px-8">
        <div className={`grid grid-cols-2 gap-x-8 gap-y-10 ${grid}`}>
          <div className="col-span-2 lg:col-span-1">
            <p className="text-xl font-bold text-white">vlayer</p>
            <p className="mt-3 max-w-xs leading-relaxed">{WHAT_VLAYER_IS}.</p>
          </div>
          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="font-bold text-white">{column.title}</h2>
              <ul className="mt-2">
                {column.links.map(({ name, href }) => (
                  <li key={name}>
                    <a href={href} className={link}>
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-gray-700 pt-6">
          <p>&copy; {new Date().getFullYear()} FPI Enterprises, Inc., Ave Maria, Florida</p>
          <div className="flex flex-wrap gap-x-7">
            {product === 'crash-test' && (
              <a href="/scanner" className={link}>
                Looking for the HIPAA scanner?
              </a>
            )}
            <a href="/privacy" className={link}>
              Privacy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
