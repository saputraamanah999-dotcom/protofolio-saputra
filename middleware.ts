import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Skip admin, api, Next internals and static files
  matcher: "/((?!admin|api|_next|_vercel|.*\\..*).*)",
};
