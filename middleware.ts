import { withAuth, type NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req: NextRequestWithAuth) {
    const token = req.nextauth.token;
    const { pathname } = req.nextUrl;

    const protectedPaths = ["/dashboard", "/generate", "/history", "/settings"];
    const isProtected = protectedPaths.some((p) => pathname.startsWith(p));

    // If signed in but no niche set, redirect to onboarding
    if (
      isProtected &&
      token &&
      !token.primary_niche &&
      pathname !== "/onboarding"
    ) {
      return NextResponse.redirect(new URL("/onboarding", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/generate/:path*",
    "/history/:path*",
    "/settings/:path*",
    "/onboarding",
  ],
};
