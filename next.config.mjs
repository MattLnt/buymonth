/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizeCss: true,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  // La home (/) est l'accueil à 2 entrées (app/page.js) ; la vitrine pro reste sur /pro.
};

export default nextConfig;