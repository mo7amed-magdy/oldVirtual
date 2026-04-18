export const NAV = [
  { k: "sso" as const, l: "Single Sign-on & SCIM", premium: true },
  { k: "2fa" as const, l: "Two-factor authentication", premium: false },
]

export type SecurityNavKey = "sso" | "2fa"
