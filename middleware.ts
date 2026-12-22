import { NextRequest, NextResponse } from "next/server";
import { sessionCookie, verifySession } from "@/lib/session";

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isLoginPage = pathname === "/admin/login";
  const isLoginApi = pathname === "/api/admin/auth/login";
  // The admin app's home-screen icon (just the logo), which phones fetch before signing in.
  const isAppIcon = /^\/admin\/apple-icon[\w.-]*$/.test(pathname);
  if (isLoginPage || isLoginApi || isAppIcon) {
    return NextResponse.next();
  }

  const token = request.cookies.get(sessionCookie.name)?.value;
  const session = await verifySession(token);

  if (session) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/admin")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const loginUrl = new URL("/admin/login", request.url);
  return NextResponse.redirect(loginUrl);
}
