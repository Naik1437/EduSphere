import type { NextConfig } from 'next';
// Local Docker keeps the API on port 4000. Vercel routes /api to the API
// service, so the browser must use the deployment's same-origin URL there.
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? (process.env.VERCEL ? '' : 'http://localhost:4000');
const nextConfig: NextConfig = { env: { NEXT_PUBLIC_API_URL: apiUrl } };
export default nextConfig;
