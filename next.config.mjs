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
      { source: '/categorie/or-et-argent', destination: '/categorie/pieces-du-monde', permanent: true },
      { source: '/categorie/or-et-argent/page/:n', destination: '/categorie/pieces-du-monde/page/:n', permanent: true },
      { source: '/categorie/pieces-francaises', destination: '/categorie/pieces-de-france', permanent: true },
      { source: '/categorie/pieces-francaises/page/:n', destination: '/categorie/pieces-de-france/page/:n', permanent: true },
      { source: '/categorie/billets-francais', destination: '/categorie/billets-de-france', permanent: true },
      { source: '/categorie/billets-francais/page/:n', destination: '/categorie/billets-de-france/page/:n', permanent: true },
      { source: '/categorie/monnaies-et-billets-de-voyage', destination: '/categorie/pieces-du-monde', permanent: true },
      { source: '/categorie/monnaies-et-billets-de-voyage/page/:n', destination: '/categorie/pieces-du-monde/page/:n', permanent: true },
      { source: '/categorie/euros-rares', destination: '/categorie/pieces-en-euros', permanent: true },
      { source: '/categorie/euros-rares/page/:n', destination: '/categorie/pieces-en-euros/page/:n', permanent: true },
    ];
  },
};
export default nextConfig;
