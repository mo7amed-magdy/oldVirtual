import { getApiBaseUrl } from "@/lib/api/url"

export async function checkEmailExistsInDatabase(email: string): Promise<boolean | null> {
  const trimmed = email.trim().toLowerCase()
  if (!trimmed) return null
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/auth/check-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: trimmed }),
    })
    const json = await res.json()
    if (json.success === true) {
      return json.exists === true
    }
    return null
  } catch {
    return null
  }
}
