import type { NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { updateSession, guardAdmin } from "./lib/supabase/middleware";

const intlMiddleware = createIntlMiddleware(routing);

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Area admin: refresh sesi + guard role
  if (pathname.startsWith("/admin")) {
    const sessionResponse = await updateSession(request);
    const guard = await guardAdmin(request);
    return guard ?? sessionResponse;
  }
  if (pathname.startsWith("/api")) {
    return updateSession(request);
  }
  const sessionResponse = await updateSession(request);
  const intlResponse = intlMiddleware(request);
  // Gabungkan cookies sesi ke respons intl
  sessionResponse.cookies.getAll().forEach((c) => {
    intlResponse.cookies.set(c.name, c.value, c);
  });
  return intlResponse;
}

export const config = {
  matcher: "/((?!_next|_vercel|.*\\..*).*)",
};
