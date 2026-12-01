/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      { protocol: 'https', hostname: 'upload.wikimedia.org' },
      { protocol: 'https', hostname: 'thumb.wikimedia.org' },
    ],
  },
  async redirects() {
    return [
      { source: '/archives', destination: '/catalogue', permanent: true },
      { source: '/archives/:slug', destination: '/catalogue/:slug', permanent: true },
    ];
  },
};
export default nextConfig;
