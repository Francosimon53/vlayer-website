import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import CrashTestHero from "@/components/CrashTestHero";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import Integrations from "@/components/Integrations";
import Pricing from "@/components/Pricing";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

const title = "vlayer: crash tests for software that holds patient data";
const description =
  "We plant a patient who doesn’t exist inside your software, come back as a stranger, and try to reach her. Also from vlayer: an open-source HIPAA scanner for your code.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", url: "https://vlayer.app", siteName: "vlayer" },
  twitter: { card: "summary", title, description },
};

export default function Home() {
  return (
    <main>
      <Navbar />
      <CrashTestHero />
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
