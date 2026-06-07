import { getMembers } from "./members"
import { getConnectedMembers, getVisibleMembersForClient } from "./member-relationships"
import { getProjects } from "./projects"
import { getTasks } from "./tasks"
import { getTeams } from "./teams"
import type { Member } from "@/types/people/members"
import { writeCache } from "@/components/people/shared/hooks/list-cache-registry"
import { markBootstrapWarm, shouldSkipBootstrapWarm } from "./bootstrap-warm-cache"

type WarmCoreDataOptions = {
  onProgress?: (message: string) => void
  currentMember?: Member | null
  firebaseUid?: string | null
  /** When true, always refetch (e.g. user clicked Retry). */
  force?: boolean
}

function isTransientBootstrapError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase()
  return (
    msg.includes("internal server error") ||
    msg.includes("quota exceeded") ||
    msg.includes("resource_exhausted") ||
    msg.includes("failed to fetch") ||
    msg.includes("network") ||
    msg.includes("503")
  )
}

async function runBootstrapStep(
  label: string,
  fn: () => Promise<unknown>,
  onProgress?: (message: string) => void,
): Promise<void> {
  onProgress?.(label)
  try {
    await fn()
  } catch (err) {
    if (isTransientBootstrapError(err)) {
      console.warn(`[bootstrap] ${label} skipped:`, err)
      return
    }
    throw err
  }
}

/**
 * Warms core authenticated data during the bootstrap loader.
 * Transient backend/quota failures are logged and skipped so sign-in can continue.
 */
export async function warmCoreDataForBootstrap(options: WarmCoreDataOptions = {}): Promise<void> {
  const { onProgress, currentMember, firebaseUid, force } = options

  if (!force && firebaseUid && shouldSkipBootstrapWarm(firebaseUid)) {
    onProgress?.("Using cached session data...")
    return
  }

  await runBootstrapStep("Loading permissions and members...", () => getMembers({ retries: 1 }), onProgress)

  if (currentMember) {
    await runBootstrapStep("Loading hierarchy data...", async () => {
      const normalizedRole = (currentMember.role || "").toLowerCase().replace(/\s+/g, "")
      const isViewer = normalizedRole === "viewer" || normalizedRole === "client" || normalizedRole === "user"
      const isAdminOrOwner = normalizedRole === "superadmin" || normalizedRole === "admin" || normalizedRole === "owner"

      if (!isAdminOrOwner) {
        if (isViewer) {
          const vis = await getVisibleMembersForClient(currentMember.id)
          writeCache(`hierarchy-client-${currentMember.id}`, vis)
        } else {
          const conn = await getConnectedMembers(currentMember.id)
          writeCache(`hierarchy-manager-${currentMember.id}`, conn)
        }
      }
    }, onProgress)
  }

  await runBootstrapStep("Loading projects...", () => getProjects({ retries: 1 }), onProgress)
  await runBootstrapStep("Loading tasks...", () => getTasks(undefined, { retries: 1 }), onProgress)
  await runBootstrapStep("Loading teams...", () => getTeams(), onProgress)

  onProgress?.("Finishing up...")
  if (firebaseUid) markBootstrapWarm(firebaseUid)
}
