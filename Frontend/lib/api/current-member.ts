import { isValidUuid } from "@/lib/uuid"
import { fetchCurrentMember } from "./members"

/**
 * Resolves the signed-in user's `members.id` (Firestore UUID), not Firebase Auth uid.
 */
export async function resolveCurrentMemberId(): Promise<string | undefined> {
  try {
    const member = await fetchCurrentMember()
    const id = member?.id
    return isValidUuid(id) ? id : undefined
  } catch {
    return undefined
  }
}
