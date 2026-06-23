import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This app's pages all read live SQLite state (project list, synced metrics) directly
  // in Server Components with no caching desired anywhere — Cache Components' "dynamic
  // by default" model matches that intent, instead of relying on classic per-page
  // `export const dynamic = 'force-dynamic'` (easy to forget on a new page).
  cacheComponents: true,
  // Without this, opening the dev server over a LAN IP (e.g. http://192.168.x.y:3000)
  // makes Next block its own /_next dev chunks as cross-origin, so the page never
  // hydrates — client forms silently fall back to a native GET submit (blank reload,
  // nothing saved). These private-range wildcards keep LAN dev access working.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
};

export default nextConfig;
