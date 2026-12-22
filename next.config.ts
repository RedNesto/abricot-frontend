import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* On n'utilise pas cacheComponents puisqu'on fait tout le rendu côté client */
  cacheComponents: false,
  partialPrefetching: false,
  async redirects() {
    return [
      {
        source: '/',
        destination: '/dashboard',
        permanent: true,
      },
      {
        source: '/dashboard',
        destination: '/dashboard/list',
        permanent: true,
      },
    ]
  }
};

export default nextConfig;
