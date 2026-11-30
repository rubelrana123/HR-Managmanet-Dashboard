import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, routes } from "@/config/site";

/**
 * Optimistic auth gate: checks the backend's cookie exists (cookies are per-host, so
 * localhost:5000's cookie is visible on localhost:3000). The backend still validates every request.
 * In production, serve the API and dashboard under the same parent domain for this to work.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = req.cookies.has(AUTH_COOKIE) || req.cookies.has("refreshToken");
  const isAuthPage = pathname === routes.login;

  if (!hasSession && !isAuthPage) {
    const url = new URL(routes.login, req.url);
    if (pathname !== "/") url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  if (hasSession && isAuthPage) return NextResponse.redirect(new URL(routes.home, req.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg|ico|webp)$).*)"],
};
