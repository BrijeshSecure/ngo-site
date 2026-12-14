import { NextRequest, NextResponse } from "next/server";

/**
 * Tenant resolution helper for local/dev:
 *  - ?tenant=slug  -> stored in cookie, removed from URL
 *  - ?preview=tok  -> stored in cookie (draft preview), removed from URL
 *  - ?page=slug    -> kept in URL (preview a specific page)
 * Real subdomains resolve via Host header and never hit this.
 */
export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const tenant = url.searchParams.get("tenant");
  const preview = url.searchParams.get("preview");

  if (!tenant && !preview) return NextResponse.next();

  url.searchParams.delete("tenant");
  url.searchParams.delete("preview");

  const res = NextResponse.redirect(url);
  if (tenant) res.cookies.set("advyat_tenant", tenant, { path: "/", maxAge: 60 * 60 * 24 * 30 });
  if (preview) res.cookies.set("advyat_preview", preview, { path: "/", maxAge: 60 * 60 });
  return res;
}

export const config = {
  matcher: ["/((?!admin|api|_next|.*\\..*).*)"],
};
