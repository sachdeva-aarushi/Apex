import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that require authentication
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/jd-analytics",
  "/resume-parser",
  "/skill-match",
  "/talent-check",
  "/profile",
  "/chat",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if target is a protected inner page
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  // Check for session cookie
  const sessionCookie = request.cookies.get("apex_session");
  const hasSupabaseCookie = Array.from(request.cookies.getAll()).some(
    (c) => c.name.startsWith("sb-") && c.value
  );

  const isAuthenticated = Boolean(sessionCookie?.value || hasSupabaseCookie);

  // 1. If accessing protected page without authentication -> redirect to /auth/login
  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. If already logged in and visiting login/register -> redirect to /dashboard
  if ((pathname === "/auth/login" || pathname === "/auth/register") && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, assets)
     */
    "/((?!_next/static|_next/image|favicon.ico|images/).*)",
  ],
};
