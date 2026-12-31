/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Images of up to 4 MB are sent through server actions (default: 1 MB).
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ibb.co"
      },
      {
        protocol: "https",
        hostname: "i.ibb.co.com"
      },
    ],
  },
};

export default nextConfig;
