import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { WHAT_VLAYER_IS } from "@/lib/vlayer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** What a page shows when it doesn’t name itself. */
export const metadata: Metadata = {
  title: "vlayer",
  description: `${WHAT_VLAYER_IS}.`,
  authors: [{ name: "vlayer" }],
  openGraph: { type: "website", siteName: "vlayer" },
  twitter: { card: "summary" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
