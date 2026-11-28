import type { NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { updateSession } from "./lib/supabase/middleware";

const intlMiddleware = createIntlMiddleware(routing);

export default async function middleware(request: NextRequest) {
  // 1. Refresh sesi Supabase (semua rute non-statis, termasuk /admin)
  const sessionResponse = await updateSession(request);
  // 2. Routing locale hanya untuk area publik
  if (
    request.nextUrl.pathname.startsWith("/admin") ||
    request.nextUrl.pathname.startsWith("/api")
  ) {
    return sessionResponse;
  }
  return intlMiddleware(request);
}

export const config = {
  matcher: "/((?!_next|_vercel|.*\\..*).*)",
};
