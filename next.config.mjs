/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pin the workspace root: a stray lockfile in a parent directory otherwise confuses Turbopack.
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
