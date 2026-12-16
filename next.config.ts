import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* On n'utilise pas cacheComponents puisqu'on fait tout le rendu côté client */
  cacheComponents: false,
  partialPrefetching: false,
};

export default nextConfig;
