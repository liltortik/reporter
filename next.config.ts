import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This app's pages all read live SQLite state (project list, synced metrics) directly
  // in Server Components with no caching desired anywhere — Cache Components' "dynamic
  // by default" model matches that intent, instead of relying on classic per-page
  // `export const dynamic = 'force-dynamic'` (easy to forget on a new page).
  cacheComponents: true,
};

export default nextConfig;
