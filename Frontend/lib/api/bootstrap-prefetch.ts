import { getMembers } from "./members"
import { getConnectedMembers, getVisibleMembersForClient } from "./member-relationships"
import { getProjects } from "./projects"
import { getTasks } from "./tasks"
import { getTeams } from "./teams"
import type { Member } from "@/types/people/members"
import { writeCache } from "@/components/people/shared/hooks/list-cache-registry"

type WarmCoreDataOptions = {
  onProgress?: (message: string) => void
  currentMember?: Member | null
}

/**
 * Warms core authenticated data during the bootstrap loader.
 * Throws if any critical data fails to load, allowing retry.
 */
export async function warmCoreDataForBootstrap(options: WarmCoreDataOptions = {}): Promise<void> {
  const { onProgress, currentMember } = options

  onProgress?.("Loading permissions and members...")
  await getMembers({ retries: 1 })

  if (currentMember) {
    onProgress?.("Loading hierarchy data...")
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
  }

  onProgress?.("Loading projects...")
  await getProjects({ retries: 1 })

  onProgress?.("Loading tasks...")
  await getTasks(undefined, { retries: 1 })

  onProgress?.("Loading teams...")
  await getTeams()
  
  onProgress?.("Finishing up...")
}
