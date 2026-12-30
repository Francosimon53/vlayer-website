import { randomBytes } from "node:crypto";
import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";

/** The scanner’s accounts and paid plans, closed on December 30, 2026, and what sold them. */
const CLOSED = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/auth/:path*',
  '/dashboard/:path*',
  '/projects/:path*',
  '/scans/:path*',
  '/reports/:path*',
  '/settings/:path*',
  '/team/:path*',
  '/templates/:path*',
  '/pricing',
  '/agencies',
];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      ...CLOSED.map((source) => ({ source, destination: '/scanner', permanent: false })),
      { source: '/sample-report', destination: '/crash-test/sample-report', permanent: false },
      { source: '/sample-report.pdf', destination: '/crash-test/sample-report', permanent: false },
    ];
  },
  turbopack: {
    root: __dirname,
  },
  // Seals the games at /luz. Without LUZ_GAME_SECRET in Vercel each build makes its own key, so a
  // redeploy only ends the games in progress. Only app/api/luz/route.ts may read it: Next.js copies
  // the value wherever the name appears.
  env: process.env.LUZ_GAME_SECRET
    ? undefined
    : { LUZ_GAME_SECRET: randomBytes(32).toString("base64url") },
};

export default withBotId(nextConfig);
