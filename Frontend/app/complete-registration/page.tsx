import { redirect } from "next/navigation"

/** Password step is shown as a mandatory overlay on the home dashboard (see `CompleteRegistrationGate`). */
export default function CompleteRegistrationPage() {
  redirect("/")
}
