const DISALLOWED = [
  "/dashboard/",
  "/api/",
  "/sign-in/",
  "/sign-up/",
  "/invoice/",
  "/quote/",
  "/maintenance/",
  "/onboarding/",
];

/**
 * Serves /robots.txt as plain text so the Content Signals Policy line
 * (`Content-Signal`) can be declared alongside the crawl rules.
 */
export const dynamic = "force-static";

export function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rizmec.com";

  const groups = ["*", "Googlebot"]
    .map((userAgent) =>
      [
        `User-agent: ${userAgent}`,
        "Allow: /",
        ...DISALLOWED.map((path) => `Disallow: ${path}`),
      ].join("\n"),
    )
    .join("\n\n");

  const body = [
    "# robots.txt for RIZMEC",
    "",
    "Content-Signal: search=yes, ai-train=no",
    "",
    groups,
    "",
    `Sitemap: ${baseUrl}/sitemap.xml`,
    `Host: ${baseUrl}`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Signal": "search=yes, ai-train=no",
      "Cache-Control": "public, max-age=0, s-maxage=86400",
    },
  });
}
