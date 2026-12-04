import { NextResponse, type NextRequest } from "next/server";

/**
 * Arabic pages live under /ar/… and are served by the same page files.
 * /ar/donate is rewritten to /donate with an `x-lang: ar` request header; everything else gets `x-lang: en`.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const headers = new Headers(request.headers);

  if (pathname === "/ar" || pathname.startsWith("/ar/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    headers.set("x-lang", "ar");
    return NextResponse.rewrite(url, { request: { headers } });
  }

  headers.set("x-lang", "en");
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Skip Next.js internals, API routes, the admin panel and files with an extension (images, .ics, …).
  matcher: ["/((?!_next/|api/|admin|.*\\..*).*)"],
};
