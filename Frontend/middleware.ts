import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/** Relaxes COOP so Firebase `signInWithPopup` can read `popup.closed` / close the helper window. */
export function middleware(_request: NextRequest) {
  const res = NextResponse.next()
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups")
  return res
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
}
