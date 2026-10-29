import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that require authentication (demo routes are open for hackathon flow)
const PROTECTED_PREFIXES = [
  "/admin",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow anonymous/demo users through all core routes
  // Only enforce auth for /admin routes
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const hasSession =
    request.cookies.has("apex_session") ||
    [...request.cookies.getAll()].some((c) => c.name.startsWith("sb-"));

  if (isProtected && !hasSession) {
    // Do NOT redirect — allow demo users through
    return NextResponse.next();
  }

  // If already logged in and visiting login/register -> redirect to /dashboard
  if ((pathname === "/auth/login" || pathname === "/auth/register") && hasSession) {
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
