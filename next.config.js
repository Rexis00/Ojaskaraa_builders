/** @type {import('next').NextConfig} */
const nextConfig = {
  // "standalone" output (.next/standalone/server.js) is for hosts that run
  // that file directly instead of the `next start` CLI (e.g. cPanel's
  // Node.js Selector / Passenger). package.json's own "start" script runs
  // `next start` — and Next.js explicitly does not support that combination
  // (it warns "next start does not work with output: standalone" and can
  // misbehave at runtime). Since nothing here actually runs the standalone
  // server, leave this unset and let `next start` serve the regular build.
  // Only re-enable this if "start" is changed to run
  // `node .next/standalone/server.js` instead.
  // client.<our domain> opens the client login once that subdomain points here.
  async redirects() {
    return [{ source: "/", has: [{ type: "host", value: "client\\..+" }], destination: "/client", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // The phone apps' helper must always be the newest copy.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
      {
        // A changed photo or video always gets a new file name.
        source: "/uploads/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "img.youtube.com" },
    ],
  },
  experimental: {
    // Next.js 16 caps request bodies passing through middleware.ts at 10MB by
    // default. Our middleware matches /api/admin/:path*, which includes the
    // media upload route — so without raising this, any video upload over
    // 10MB gets cut off before it reaches our own 200MB size check, and fails
    // with a misleading "Missing file or section" error. Match our route's
    // own cap (see MAX_SIZE_BYTES in app/api/admin/upload/route.ts).
    proxyClientMaxBodySize: "200mb",
  },
};

module.exports = nextConfig;
