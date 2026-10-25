/** @type {import('next').NextConfig} */
// Vercel uses Next.js's default output; only the Docker build needs server.js.
const nextConfig = {
  ...(process.env.WEB3_DOCKER_STANDALONE === '1' ? { output: 'standalone' } : {}),
};

export default nextConfig;
