import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: redirects visitors without a session cookie before rendering.
// Real authentication and role checks happen server-side in layouts and server actions.
export function proxy(request: NextRequest) {
  if (!request.cookies.has("sg_session")) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/checkout/:path*"],
};
