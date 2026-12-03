import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // One host: www serves the same pages, so send it to the canonical domain.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.drakmarketing.com" }],
        destination: "https://drakmarketing.com/:path*",
        permanent: true,
      },
      // Old URLs from the previous version of the site that Google still crawls.
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/work-examples.html", destination: "/work", permanent: true },
      {
        source: "/blog/retargeting-ads-dont-overpay-for-customers",
        destination: "/blog/retargeting-ads-dont-overpay",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
