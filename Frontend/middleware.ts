import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * Firebase OAuth redirect/popup flows need COOP that allows cross-origin popups to communicate.
 * @see https://firebase.google.com/docs/auth/web/google-signin
 */
export function middleware(request: NextRequest) {
  const response = NextResponse.next()
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups")
  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
