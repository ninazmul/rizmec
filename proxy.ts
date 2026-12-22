import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getMarkdownForPath } from "@/lib/agent/markdown";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"]);

/**
 * True when the client is an agent that prefers a Markdown representation of
 * the page (Accept: text/markdown, a `.md` suffix, or `?format=md`).
 */
function prefersMarkdown(request: NextRequest): boolean {
  if (request.method !== "GET") return false;
  // Never interfere with React Server Component navigations.
  if (request.headers.get("rsc") === "1") return false;

  const { pathname, searchParams } = request.nextUrl;
  if (searchParams.get("format") === "md") return true;
  if (pathname.endsWith(".md")) return true;

  const accept = request.headers.get("accept") ?? "";
  return accept.includes("text/markdown");
}

export default clerkMiddleware(async (auth, req) => {
  if (prefersMarkdown(req)) {
    const markdown = getMarkdownForPath(req.nextUrl.pathname);
    if (markdown) {
      return new NextResponse(markdown, {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "Content-Signal": "search=yes, ai-train=no",
          Vary: "Accept",
          "Cache-Control": "public, max-age=0, s-maxage=3600",
        },
      });
    }
  }

  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
