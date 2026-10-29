/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ["images.unsplash.com", "avatars.githubusercontent.com"],
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      // html2pdf.js is a browser-only library — exclude from server bundle
      config.externals = [...(config.externals || []), "html2pdf.js"];
    }
    return config;
  },
};

export default nextConfig;
