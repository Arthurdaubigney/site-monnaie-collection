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
      { source: '/estimation', destination: '/contact', permanent: true },
      { source: '/archives', destination: '/catalogue', permanent: true },
      { source: '/archives/:slug', destination: '/catalogue/:slug', permanent: true },
      { source: '/catalogue/50-nouveaux-francs-henri-iv-1959-400-312864', destination: '/catalogue/50-nouveaux-francs-henri-iv-type-1959-1959-n205323', permanent: true },
      { source: '/catalogue/500-francs-chateaubriand-1946-400-312862', destination: '/catalogue/500-francs-chateaubriand-type-1945-1946-n205869', permanent: true },
      { source: '/catalogue/100-francs-corneille-1976-255-178792', destination: '/catalogue/100-francs-corneille-type-1964-1976-n203086', permanent: true },
      { source: '/catalogue/50-francs-le-verrier-1950-255-178782', destination: '/catalogue/50-francs-le-verrier-type-1946-1950-n206061', permanent: true },
      { source: '/catalogue/10-francs-berlioz-1974-255-178791', destination: '/catalogue/10-francs-berlioz-type-1972-1974-n205209', permanent: true },
      { source: '/catalogue/50-francs-quentin-de-la-tour-1979-255-178796', destination: '/catalogue/50-francs-quentin-de-la-tour-type-1976-1979-n204981', permanent: true },
      { source: '/catalogue/20-francs-debussy-1980-578-529012', destination: '/catalogue/20-francs-debussy-1980-n329910', permanent: true },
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
