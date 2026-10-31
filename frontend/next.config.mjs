/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disabled: React StrictMode double-mounts effects in dev, which causes
  // real-time voice sessions (TTS/STT) to fire twice and produce audio echo
  // on the first greeting. Guards are in place at the component level instead.
  reactStrictMode: false,
  images: {
    domains: ["images.unsplash.com", "avatars.githubusercontent.com"],
  },
};

export default nextConfig;
