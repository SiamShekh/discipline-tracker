import { NextResponse } from "next/server";

const PROTECTED = ["/dashboard", "/summary", "/todos", "/reflections"];
const AUTH_PAGES = ["/login", "/register"];

export function middleware(req) {
  const token = req.cookies.get("dt_token")?.value;
  const { pathname } = req.nextUrl;

  const isProtected = PROTECTED.some((p) => pathname.startsWith(p));
  const isAuthPage = AUTH_PAGES.some((p) => pathname.startsWith(p));

  if (isProtected && !token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }
  if (isAuthPage && token) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/summary/:path*",
    "/todos/:path*",
    "/reflections/:path*",
    "/login",
    "/register",
  ],
};
