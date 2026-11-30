/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  async redirects() {
    return [
      { source: '/archives', destination: '/catalogue', permanent: true },
      { source: '/archives/:slug', destination: '/catalogue/:slug', permanent: true },
    ];
  },
};
export default nextConfig;
