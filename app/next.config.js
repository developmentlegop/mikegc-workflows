/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Keep pdf-parse (pdf.js) out of the server bundle; bundling it breaks PDF parsing at runtime.
  serverExternalPackages: ['pdf-parse'],
  // No next/image in the app: the image optimizer stays off, which also closes its remotePatterns DoS advisory.
  images: { unoptimized: true },
};

module.exports = nextConfig;
