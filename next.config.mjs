const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rizmec.com";

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "utfs.io", port: "" },
      { protocol: "https", hostname: "img.clerk.com", port: "" },
      { protocol: "https", hostname: "ufs.sh", port: "" },
      { protocol: "https", hostname: "*.ufs.sh", port: "" },
    ],
  },
  async headers() {
    return [
      {
        // Declare how the content may be used (Content Signals Policy).
        source: "/:path*",
        headers: [
          { key: "Content-Signal", value: "search=yes, ai-train=no" },
        ],
      },
      {
        // Advertise agent resources (RFC 8288) from the homepage.
        source: "/",
        headers: [
          {
            key: "Link",
            value:
              `<${baseUrl}/llms.txt>; rel="llms"; type="text/plain", ` +
              `<${baseUrl}/?format=md>; rel="alternate"; type="text/markdown", ` +
              `<${baseUrl}/.well-known/mcp/server-card.json>; rel="describedby"; type="application/json"`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
