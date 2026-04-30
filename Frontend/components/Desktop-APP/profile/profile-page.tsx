"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Mail, KeyRound, Trash2, ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { useAuth } from "@/components/Desktop-APP/auth-context"
import { UserAvatarImage } from "@/components/Desktop-APP/ui/user-avatar-image"
import {
  clearUploadedProfileAvatarWithBackend,
  uploadProfileAvatarWithBackend,
} from "@/lib/auth/profile-avatar-api"
import { patchProfileSettingsWithBackend } from "@/lib/auth/profile-settings-api"

function getInitials(name: string | null): string {
  if (!name) return "U"
  const parts = name.split(" ").filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

function TwoFactorToggle({ value, onValueChange }: { value: boolean; onValueChange: (next: boolean) => void }) {
  return (
    <div className="inline-flex items-center rounded-full bg-slate-200 p-0.5 dark:bg-slate-700">
      <button
        type="button"
        className={cn(
          "rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide transition-colors",
          value ? "bg-white text-slate-700 shadow-sm dark:bg-[#191f31] dark:text-[#dce1fb]" : "text-slate-500 dark:text-[#bccbb9]",
        )}
        onClick={() => onValueChange(true)}
      >
        On
      </button>
      <button
        type="button"
        className={cn(
          "rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide transition-colors",
          !value ? "bg-white text-slate-700 shadow-sm dark:bg-[#191f31] dark:text-[#dce1fb]" : "text-slate-500 dark:text-[#bccbb9]",
        )}
        onClick={() => onValueChange(false)}
      >
        Off
      </button>
    </div>
  )
}

const MAX_AVATAR_BYTES = Math.floor(2.4 * 1024 * 1024)

export function ProfilePage({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { isDark } = useTheme()
  const { user, profile, logout, refreshProfile } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const displayName = user?.displayName || ""
  const nameParts = displayName.split(" ").filter(Boolean)
  const splitFirst = nameParts[0] || ""
  const splitRest = nameParts.slice(1).join(" ") || ""
  const initialFirstName = typeof profile?.firstName === "string" ? profile.firstName : splitFirst
  const initialLastName = typeof profile?.lastName === "string" ? profile.lastName : splitRest
  const initialEmail = user?.email || ""
  const initialPay =
    typeof profile?.payRateUsdPerHour === "number" && !Number.isNaN(profile.payRateUsdPerHour)
      ? String(profile.payRateUsdPerHour)
      : ""
  const initialTwoFactor = profile?.twoFactorEnabled === true
  const initialAvatar =
    profile?.photoURL ||
    user?.photoURL ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${getInitials(displayName)}`

  const [firstName, setFirstName] = useState(initialFirstName)
  const [lastName, setLastName] = useState(initialLastName)
  const [email, setEmail] = useState(initialEmail)
  const [payRate, setPayRate] = useState(initialPay)
  const [twoFactorOn, setTwoFactorOn] = useState(initialTwoFactor)
  const [avatarUrl, setAvatarUrl] = useState(initialAvatar)
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved">("idle")
  const [saveBusy, setSaveBusy] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [avatarMessage, setAvatarMessage] = useState<string | null>(null)

  useEffect(() => {
    setFirstName(initialFirstName)
    setLastName(initialLastName)
    setEmail(initialEmail)
    setPayRate(initialPay)
    setTwoFactorOn(initialTwoFactor)
    setAvatarUrl(initialAvatar)
  }, [initialFirstName, initialLastName, initialEmail, initialPay, initialTwoFactor, initialAvatar])

  const inputCls = cn(
    "w-full rounded-lg border px-2.5 py-2 text-xs transition-colors placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400",
    isDark ? "border-white/10 bg-[#151b2d] text-[#dce1fb]" : "border-slate-200 bg-white text-slate-700",
  )

  const labelCls = cn(
    "mb-1.5 block text-[10px] font-bold uppercase tracking-wider",
    isDark ? "text-[#bccbb9]" : "text-slate-400",
  )

  const resetForm = useCallback(() => {
    setFirstName(initialFirstName)
    setLastName(initialLastName)
    setEmail(initialEmail)
    setPayRate(initialPay)
    setTwoFactorOn(initialTwoFactor)
    setAvatarUrl(initialAvatar)
    setSaveStatus("idle")
    setSaveMessage(null)
  }, [initialFirstName, initialLastName, initialEmail, initialPay, initialTwoFactor, initialAvatar])

  async function handleSave() {
    if (!user) return
    setSaveBusy(true)
    setSaveMessage(null)
    try {
      const trimmedPay = payRate.trim()
      const payRateUsdPerHour: number | null =
        trimmedPay === "" ? null : Number.isNaN(Number.parseFloat(trimmedPay)) ? null : Number.parseFloat(trimmedPay)
      await patchProfileSettingsWithBackend(user, {
        firstName,
        lastName,
        payRateUsdPerHour,
        twoFactorEnabled: twoFactorOn,
      })
      await refreshProfile()
      setSaveStatus("saved")
      window.setTimeout(() => setSaveStatus("idle"), 2000)
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "Could not save profile.")
    } finally {
      setSaveBusy(false)
    }
  }

  function handleDeleteAccount() {
    if (
      typeof window !== "undefined" &&
      window.confirm("Delete your account? This cannot be undone.")
    ) {
      logout()
    }
  }

  async function onAvatarFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file || !file.type.startsWith("image/")) return
    if (!user) return
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarMessage("Image is too large (max about 2.4MB).")
      return
    }
    setAvatarBusy(true)
    setAvatarMessage(null)
    let preview: string | null = null
    try {
      preview = URL.createObjectURL(file)
      setAvatarUrl(preview)
      const uploaded = await uploadProfileAvatarWithBackend(user, file)
      await refreshProfile()
      setAvatarUrl(
        uploaded?.photoURL ||
          `https://api.dicebear.com/7.x/avataaars/svg?seed=${getInitials(displayName)}`,
      )
      if (preview) URL.revokeObjectURL(preview)
    } catch (err) {
      if (preview) URL.revokeObjectURL(preview)
      setAvatarUrl(initialAvatar)
      setAvatarMessage(err instanceof Error ? err.message : "Could not upload picture.")
    } finally {
      setAvatarBusy(false)
    }
  }

  async function onDeleteUploadedAvatar() {
    if (!user || !profile?.avatarStoragePath) return
    setAvatarBusy(true)
    setAvatarMessage(null)
    try {
      const cleared = await clearUploadedProfileAvatarWithBackend(user)
      await refreshProfile()
      setAvatarUrl(
        cleared?.photoURL ||
          `https://api.dicebear.com/7.x/avataaars/svg?seed=${getInitials(displayName)}`,
      )
    } catch (err) {
      setAvatarMessage(err instanceof Error ? err.message : "Could not remove picture.")
    } finally {
      setAvatarBusy(false)
    }
  }

  const card = isDark ? "border-white/10 bg-[#191f31]/80" : "border-slate-100 bg-white"
  const muted = isDark ? "text-[#bccbb9]" : "text-slate-500"
  const title = isDark ? "text-[#dce1fb]" : "text-slate-800"
  const sideBtn = cn(
    "w-full rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
    isDark
      ? "border-white/10 bg-[#151b2d] text-[#dce1fb] hover:bg-[#252b3d]"
      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
  )

  return (
    <div className={cn("flex h-full min-h-0 flex-col", isDark ? "bg-[#101417]" : "bg-slate-50/40")}>
      <div
        className={cn(
          "mx-auto flex w-full max-w-5xl min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-2 py-6 scrollbar-hide sm:flex-row sm:px-4",
        )}
        style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}
      >
        {/* Left: picture & account actions */}
        <aside className="flex w-full shrink-0 flex-col items-center sm:w-[220px] sm:items-stretch">
          <div
            className={cn(
              "flex h-40 w-40 items-center justify-center overflow-hidden rounded-full border-4 shadow-sm sm:h-44 sm:w-44",
              isDark ? "border-[#3d4a3d]/50 bg-[#6b38d4]/30" : "border-white bg-violet-100 shadow-md",
            )}
          >
            <UserAvatarImage src={avatarUrl} alt="Profile" className="h-full w-full object-cover" />
          </div>

          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onAvatarFile} />

          <button
            type="button"
            disabled={avatarBusy || !user}
            onClick={() => fileInputRef.current?.click()}
            className="mt-3 text-sm font-semibold text-blue-500 hover:text-blue-600 disabled:pointer-events-none disabled:opacity-50"
          >
            {avatarBusy ? "Working…" : "Change picture"}
          </button>
          {avatarMessage ? (
            <p className={cn("mt-2 max-w-[240px] text-center text-xs", isDark ? "text-amber-200/90" : "text-amber-700")}>
              {avatarMessage}
            </p>
          ) : null}

          <div className="mt-5 flex w-full max-w-[240px] flex-col gap-2 sm:max-w-none">
            <button
              type="button"
              disabled={avatarBusy || !user || !profile?.avatarStoragePath}
              title={
                !profile?.avatarStoragePath
                  ? "Only pictures you uploaded here can be removed (not Google or Apple account photos)."
                  : undefined
              }
              onClick={() => void onDeleteUploadedAvatar()}
              className={cn(sideBtn, "disabled:pointer-events-none disabled:opacity-50")}
            >
              <span className="flex items-center justify-center gap-2">
                <ImageIcon className="h-4 w-4 opacity-70" />
                Delete uploaded picture
              </span>
            </button>
            <button type="button" className={sideBtn}>
              <span className="flex items-center justify-center gap-2">
                <Mail className="h-4 w-4 opacity-70" />
                Change email
              </span>
            </button>
            <button type="button" className={sideBtn}>
              <span className="flex items-center justify-center gap-2">
                <KeyRound className="h-4 w-4 opacity-70" />
                Change password
              </span>
            </button>
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="mt-1 w-full rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
            >
              <span className="flex items-center justify-center gap-2">
                <Trash2 className="h-4 w-4" />
                Delete account
              </span>
            </button>
          </div>
        </aside>

        {/* Right: form */}
        <div className="min-w-0 flex-1">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <h1 className={cn("text-2xl font-bold tracking-tight", title)}>Edit account</h1>
            <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center">
              {saveMessage ? (
                <p className={cn("max-w-xs text-right text-xs", isDark ? "text-amber-200/90" : "text-amber-700")}>
                  {saveMessage}
                </p>
              ) : null}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={saveBusy}
                  onClick={resetForm}
                  className={cn(
                    "rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                    isDark ? "border-white/10 text-[#dce1fb] hover:bg-white/5" : "border-slate-200 text-slate-700 hover:bg-slate-50",
                    saveBusy && "pointer-events-none opacity-50",
                  )}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saveBusy || !user}
                  onClick={() => void handleSave()}
                  className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-600 disabled:pointer-events-none disabled:opacity-50"
                >
                  {saveBusy ? "Saving…" : saveStatus === "saved" ? "Saved" : "Save"}
                </button>
              </div>
            </div>
          </div>

          <div className={cn("rounded-2xl border p-5 shadow-sm sm:p-6", card)}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>First name</label>
                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Last name</label>
                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className={inputCls} />
              </div>
            </div>

            <div className="mt-4">
              <label className={labelCls}>Email</label>
              <div className="flex gap-2">
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={cn(inputCls, "flex-1")} />
                <button
                  type="button"
                  className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-blue-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#151b2d] dark:hover:bg-[#252b3d]"
                >
                  Change
                </button>
              </div>
            </div>

            <div className="mt-4">
              <label className={labelCls}>Pay rate</label>
              <div className="flex max-w-xs">
                <input
                  type="number"
                  value={payRate}
                  onChange={(e) => setPayRate(e.target.value)}
                  placeholder="Rate"
                  className={cn(inputCls, "min-w-0 flex-1 rounded-r-none border-r-0")}
                />
                <span
                  className={cn(
                    "whitespace-nowrap rounded-r-lg border px-2.5 py-2 text-xs",
                    isDark ? "border-white/10 bg-[#151b2d] text-[#bccbb9]" : "border-slate-200 bg-slate-100 text-slate-500",
                  )}
                >
                  USD/hr
                </span>
              </div>
            </div>

            <div className={cn("mt-8 border-t pt-6", isDark ? "border-white/10" : "border-slate-100")}>
              <p className={cn("text-[10px] font-bold uppercase tracking-wider", muted)}>Manage two-factor authentication</p>
              <p className={cn("mt-2 max-w-xl text-sm leading-relaxed", muted)}>
                Two-factor authentication is an extra layer of security that requires you to enter a code from your phone when
                logging into your account from an untrusted device.
              </p>
              <div className="mt-4 flex items-center gap-3">
                <TwoFactorToggle value={twoFactorOn} onValueChange={setTwoFactorOn} />
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => onNavigate("command-center")}
              className={cn(
                "rounded-lg border px-4 py-2 text-sm font-medium",
                isDark ? "border-white/10 text-[#dce1fb]" : "border-slate-200 text-slate-700",
              )}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
