// The fixture server's origin, set only for end-to-end runs (ADR-0010). It is read at build time
// because Next bakes the image settings into the build.
const fixtureBase = process.env.ITUNES_API_BASE_URL
  ? new URL(process.env.ITUNES_API_BASE_URL)
  : undefined;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pin the workspace root: a stray lockfile in a parent directory otherwise confuses Turbopack.
  turbopack: { root: import.meta.dirname },
  images: {
    remotePatterns: [
      // Podcast artwork is served by Apple's image CDN and nowhere else.
      { protocol: "https", hostname: "*.mzstatic.com", pathname: "/image/**" },
      ...(fixtureBase
        ? [
            {
              protocol: fixtureBase.protocol.replace(":", ""),
              hostname: fixtureBase.hostname,
              port: fixtureBase.port,
              pathname: "/art/**",
            },
          ]
        : []),
    ],
    // The optimizer refuses local addresses by default; the e2e fixture server is on localhost.
    dangerouslyAllowLocalIP: Boolean(fixtureBase),
  },
};

export default nextConfig;
