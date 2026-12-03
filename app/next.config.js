/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Keep pdf-parse (pdf.js) out of the webpack bundle; bundling it breaks PDF parsing at runtime
  experimental: {
    serverComponentsExternalPackages: ['pdf-parse'],
  },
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
