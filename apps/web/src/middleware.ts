import { NextRequest, NextResponse } from "next/server";

// Strictly whitelisted SigmaSpire HQ / WireGuard VPN Static IPs
const SIGMASPIRE_STAFF_IPS = new Set([
  "127.0.0.1",
  "::1",
  "49.207.192.10", // Bengaluru HQ Static Fiber IP
  "13.232.104.88", // SigmaSpire AWS Bastion WireGuard VPN
]);

const ADMIN_SUBDOMAIN_HOST = process.env.NEXT_PUBLIC_ADMIN_HOST || "citadel.sigmaspire.internal";

export function middleware(req: NextRequest) {
  const host = req.headers.get("host") || "";
  const forwardedProto = req.headers.get("x-forwarded-proto");
  const isLocalHost = host.startsWith("localhost") || host.startsWith("127.0.0.1");

  if (process.env.NODE_ENV === "production" && forwardedProto === "http" && !isLocalHost) {
    const httpsUrl = req.nextUrl.clone();
    httpsUrl.protocol = "https:";
    return NextResponse.redirect(httpsUrl, 301);
  }

  const forwardedFor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const pathname = req.nextUrl.pathname;

  const isTargetingAdminRoute =
    pathname.startsWith("/citadel") ||
    host.startsWith("citadel.");

  if (isTargetingAdminRoute) {
    // 1. Enforce Dedicated Hostname + Whitelisted Staff VPN IP
    const isAuthorizedHost = host === ADMIN_SUBDOMAIN_HOST || host.startsWith("localhost:");
    const isAuthorizedIp = SIGMASPIRE_STAFF_IPS.has(forwardedFor);

    if (!isAuthorizedHost || !isAuthorizedIp) {
      // Cloak existence: return generic 404 instead of 403 Forbidden
      return new NextResponse(null, { status: 404 });
    }

    // 2. Require Verified Citadel Session Cookie for /citadel (except /citadel/login)
    if (pathname.startsWith("/citadel") && !pathname.startsWith("/citadel/login")) {
      const staffToken = req.cookies.get("sigmaspire_citadel_session")?.value;
      if (!staffToken) {
        const loginUrl = req.nextUrl.clone();
        loginUrl.pathname = "/citadel/login";
        return NextResponse.redirect(loginUrl);
      }
    }
  }

  if (pathname.startsWith("/deployments")) {
    const userToken = req.cookies.get("sigmaspire_user_session")?.value;
    if (!userToken) {
      const loginUrl = req.nextUrl.clone();
      loginUrl.pathname = "/login";
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.*|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
