import { getFirebaseAuth } from "@/lib/firebase/config"
import { isValidUuid } from "@/lib/uuid"
import { apiPath } from "./path"
import { readJsonSafe, type ApiEnvelope } from "./http"

/**
 * Resolves the signed-in user's `members.id` (Firestore UUID), not Firebase Auth uid.
 */
export async function resolveCurrentMemberId(): Promise<string | undefined> {
  try {
    const user = getFirebaseAuth().currentUser
    if (!user) return undefined
    const token = await user.getIdToken()
    const res = await fetch(apiPath("/api/members/current"), {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) return undefined
    const json = await readJsonSafe<ApiEnvelope<{ id?: string }>>(res)
    const id = json?.data?.id
    return isValidUuid(id) ? id : undefined
  } catch {
    return undefined
  }
}
