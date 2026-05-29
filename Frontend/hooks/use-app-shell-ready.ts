"use client"

import { useLayoutEffect, useState } from "react"
import { defaultNavItemForRole } from "@/lib/auth/member-role-access"

type UseAppShellReadyArgs = {
  sessionReady: boolean
  isLoggedIn: boolean
  memberRole: string
}

/**
 * Keeps the bootstrap loader up until auth session + role are settled,
 * then picks the role-correct landing route before the shell paints.
 */
export function useAppShellReady({ sessionReady, isLoggedIn, memberRole }: UseAppShellReadyArgs) {
  const [activeItem, setActiveItem] = useState("general")
  const [shellReady, setShellReady] = useState(false)

  useLayoutEffect(() => {
    if (!sessionReady) {
      setShellReady(false)
      return
    }
    if (!isLoggedIn) {
      setShellReady(true)
      return
    }
    setActiveItem(defaultNavItemForRole(memberRole))
    setShellReady(true)
  }, [sessionReady, isLoggedIn, memberRole])

  const showBootstrapLoader = !sessionReady || (isLoggedIn && !shellReady)

  return { activeItem, setActiveItem, shellReady, showBootstrapLoader }
}
