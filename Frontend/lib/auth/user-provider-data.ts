import type { User } from "firebase/auth"

/** Provider IDs from the signed-in Firebase user (Auth “Provider” column). */
export function providerIdsFromSignedInUser(user: User): string[] {
  const list = user.providerData.map((p) => p.providerId).filter(Boolean)
  return [...new Set(list)]
}
