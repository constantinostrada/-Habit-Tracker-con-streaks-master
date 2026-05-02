/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  /**
   * Path aliases are handled by tsconfig.json.
   * Webpack aliases mirror them at build time.
   */
  webpack(config) {
    return config;
  },
};

module.exports = nextConfig;
