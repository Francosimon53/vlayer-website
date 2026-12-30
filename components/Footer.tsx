const columns = [
  {
    title: 'Crash tests',
    links: [
      { name: 'How it works', href: '/#how' },
      { name: 'Results', href: '/crash-test' },
      { name: 'Sample report', href: '/crash-test/sample-report' },
      { name: 'The Luz game', href: '/luz' },
      { name: 'Ask for a test', href: '/#ask' },
    ],
  },
  {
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
  },
  {
    title: 'vlayer',
    links: [
      { name: 'Blog', href: '/blog' },
      { name: 'hello@vlayer.app', href: 'mailto:hello@vlayer.app' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-black py-14 text-gray-300 print:hidden">
      <div className="mx-auto w-full max-w-[76rem] px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <p className="text-xl font-bold text-white">vlayer</p>
            <p className="mt-3 max-w-xs leading-relaxed">
              Crash tests for AI that handles patient data, and an open-source HIPAA scanner.
            </p>
          </div>
          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="font-bold text-white">{column.title}</h2>
              <ul className="mt-2">
                {column.links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="inline-flex min-h-9 items-center underline-offset-4 hover:text-white hover:underline"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-12 border-t border-gray-700 pt-6">
          &copy; {new Date().getFullYear()} FPI Enterprises, Inc., Ave Maria, Florida
        </p>
      </div>
    </footer>
  );
}
