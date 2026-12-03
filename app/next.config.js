/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'thelegop.com',
      },
    ],
  },
};

module.exports = nextConfig;
