import { redirect } from "next/navigation"

/** Public invite registration opens as a mandatory overlay on `/` with `?inviteToken=…` (see `app/page.tsx`). */
export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  redirect(`/?inviteToken=${encodeURIComponent(token)}`)
}
