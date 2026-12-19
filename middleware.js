import { NextResponse } from "next/server";
// Exposes the request path to server components/actions (used for admin permissions).
export function middleware(req) {
  const h = new Headers(req.headers);
  h.set("x-pathname", req.nextUrl.pathname);
  return NextResponse.next({ request: { headers: h } });
}
export const config = { matcher: ["/admin/:path*"] };
