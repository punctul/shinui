/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@punctul/core", "@punctul/primitives", "@punctul/tokens"],
  reactStrictMode: true,
};

export default nextConfig;
