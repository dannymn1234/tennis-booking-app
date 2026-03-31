import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const isCoachPage = request.nextUrl.pathname.startsWith("/coach");
  const isCoachLoginPage = request.nextUrl.pathname === "/coach-login";

  if (!isCoachPage || isCoachLoginPage) {
    return NextResponse.next();
  }

  const coachAuth = request.cookies.get("coach-auth")?.value;

  if (coachAuth === "authenticated") {
    return NextResponse.next();
  }

  const loginUrl = new URL("/coach-login", request.url);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/coach/:path*"],
};