import { randomBytes } from "node:crypto";
import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";

const nextConfig: NextConfig = {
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
