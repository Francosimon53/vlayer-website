import type { Metadata } from 'next';
import CTA from '@/components/CTA';
import Features from '@/components/Features';
import Footer from '@/components/Footer';
import Hero from '@/components/Hero';
import HowItWorks from '@/components/HowItWorks';
import Integrations from '@/components/Integrations';
import Navbar from '@/components/Navbar';

const title = 'vlayer HIPAA scanner: find where your code exposes patient data';
const description =
  'A free, open-source scanner that looks for patient data in logs, weak encryption and missing access checks in your code.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: 'https://vlayer.app/scanner' },
  openGraph: { title, description, type: 'website', url: 'https://vlayer.app/scanner', siteName: 'vlayer' },
  twitter: { card: 'summary', title, description },
};

/** What used to be the home page, without the plans. */
export default function ScannerPage() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Integrations />
      <CTA />
      <Footer />
    </main>
  );
}
