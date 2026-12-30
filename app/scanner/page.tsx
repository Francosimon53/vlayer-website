import type { Metadata } from 'next';
import CTA from '@/components/CTA';
import Features from '@/components/Features';
import Footer from '@/components/Footer';
import Hero from '@/components/Hero';
import HowItWorks from '@/components/HowItWorks';
import Integrations from '@/components/Integrations';
import Navbar from '@/components/Navbar';
import Pricing from '@/components/Pricing';

const title = 'vlayer HIPAA scanner: compliance scanning for healthcare apps';
const description =
  'Open source CLI tool that scans your codebase for HIPAA compliance issues. Detect PHI exposure, encryption gaps, and compliance violations automatically.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: 'https://vlayer.app/scanner' },
  openGraph: { title, description, type: 'website', url: 'https://vlayer.app/scanner', siteName: 'vlayer' },
  twitter: { card: 'summary', title, description },
};

/** What used to be the home page, whole. */
export default function ScannerPage() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Integrations />
      <Pricing />
      <CTA />
      <Footer />
    </main>
  );
}
