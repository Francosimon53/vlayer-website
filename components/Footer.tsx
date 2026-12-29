const footerLinks = {
  Product: [
    { name: 'Crash test', href: '/crash-test' },
    { name: 'The Luz game', href: '/luz' },
    { name: 'HIPAA scanner', href: '/#scanner' },
    { name: 'Scanner pricing', href: '/#pricing' },
    { name: 'For Agencies', href: '/agencies' },
    { name: 'CLI Docs', href: 'https://docs.vlayer.app' },
    { name: 'Blog', href: '/blog' },
  ],
  Resources: [
    { name: 'Documentation', href: 'https://docs.vlayer.app' },
    { name: 'Playground', href: 'https://play.vlayer.app' },
    { name: 'Demo Apps', href: 'https://github.com/Francosimon53/vlayer-demo-nextjs' },
    { name: 'Contact', href: 'mailto:hello@vlayer.app' },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-8 mb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-[#0066CC] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">V</span>
              </div>
              <span className="text-xl font-bold text-white">vlayer</span>
            </div>
            <p className="text-sm mb-4">
              Crash tests for software that holds patient data, and an open-source HIPAA scanner.
            </p>
            {/* Social Links */}
            <div className="flex gap-4">
              <a
                href="https://github.com/Francosimon53/verification-layer"
                aria-label="vlayer on GitHub"
                className="hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-white font-semibold mb-4">{category}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="text-sm hover:text-white transition-colors"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} vlayer. All rights reserved.
          </p>
          <p className="text-sm">
            Made with care for healthcare developers
          </p>
        </div>
      </div>
    </footer>
  );
}
