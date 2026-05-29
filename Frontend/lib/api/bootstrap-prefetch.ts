import { getMembers } from "./members"
import { getProjects } from "./projects"
import { getTasks } from "./tasks"
import { getTeams } from "./teams"

type WarmCoreDataOptions = {
  timeoutMs?: number
}

/**
 * Warms core authenticated data during the bootstrap loader.
 * This does not bypass security: every call still goes through normal auth checks.
 */
export async function warmCoreDataForBootstrap(options: WarmCoreDataOptions = {}): Promise<void> {
  const timeoutMs = options.timeoutMs ?? 1800
  const warmAll = Promise.allSettled([
    getMembers({ retries: 0 }),
    getProjects({ retries: 0 }),
    getTasks(undefined, { retries: 0 }),
    getTeams(),
  ]).then(() => undefined)

  const timeout = new Promise<void>((resolve) => {
    setTimeout(resolve, timeoutMs)
  })

  await Promise.race([warmAll, timeout])
}
