import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      // galaxy.jorgecarbajal.dev is served by this same app: the tunnel sends
      // that hostname here too, and its home page is a standalone HTML file.
      // It has to be `beforeFiles` because app/page.tsx also answers "/" and
      // would otherwise win.
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "host", value: "galaxy.jorgecarbajal.dev" }],
          destination: "/galaxy.html",
        },
      ],
    };
  },
};

export default nextConfig;
