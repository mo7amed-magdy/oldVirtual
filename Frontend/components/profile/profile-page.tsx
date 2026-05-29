"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Mail, KeyRound, Trash2, ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"
import { useAuth } from "@/components/providers/auth-context"
import { UserAvatarImage } from "@/components/ui/user-avatar-image"
import { clearUploadedProfileAvatarWithBackend, uploadProfileAvatarWithBackend } from "@/lib/auth/profile-avatar-api"
import { patchProfileSettingsWithBackend } from "@/lib/auth/profile-settings-api"

const MAX_AVATAR_BYTES = Math.floor(2.4 * 1024 * 1024)

function getInitials(name: string | null): string {
  if (!name) return "U"
  const parts = name.split(" ").filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

function TwoFactorToggle({ value, onValueChange }: { value: boolean; onValueChange: (v: boolean) => void }) {
  return (
    <div className="inline-flex items-center rounded-full bg-slate-200 p-0.5 dark:bg-slate-700">
      {[true, false].map((v) => (
        <button
          key={String(v)}
          type="button"
          onClick={() => onValueChange(v)}
          className={cn(
            "rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide transition-colors",
            value === v
              ? "bg-white text-slate-700 shadow-sm dark:bg-[#191f31] dark:text-[#dce1fb]"
              : "text-slate-500 dark:text-[#bccbb9]",
          )}
        >
          {v ? "On" : "Off"}
        </button>
      ))}
    </div>
  )
}

export function ProfilePage({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { isDark } = useTheme()
  const { user, profile, logout, refreshProfile } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const displayName = user?.displayName || ""
  const nameParts = displayName.split(" ").filter(Boolean)

  const getInitialState = useCallback(() => ({
    firstName: typeof profile?.firstName === "string" ? profile.firstName : nameParts[0] || "",
    lastName: typeof profile?.lastName === "string" ? profile.lastName : nameParts.slice(1).join(" ") || "",
    email: user?.email || "",
    payRate:
      typeof profile?.payRateUsdPerHour === "number" && !Number.isNaN(profile.payRateUsdPerHour)
        ? String(profile.payRateUsdPerHour)
        : "",
    twoFactorOn: profile?.twoFactorEnabled === true,
    avatarUrl:
      profile?.photoURL ||
      user?.photoURL ||
      `https://api.dicebear.com/7.x/avataaars/svg?seed=${getInitials(displayName)}`,
  }), [profile, user, displayName, nameParts])

  const [firstName, setFirstName] = useState(() => getInitialState().firstName)
  const [lastName, setLastName] = useState(() => getInitialState().lastName)
  const [email, setEmail] = useState(() => getInitialState().email)
  const [payRate, setPayRate] = useState(() => getInitialState().payRate)
  const [twoFactorOn, setTwoFactorOn] = useState(() => getInitialState().twoFactorOn)
  const [avatarUrl, setAvatarUrl] = useState(() => getInitialState().avatarUrl)
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved">("idle")
  const [saveBusy, setSaveBusy] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [avatarMessage, setAvatarMessage] = useState<string | null>(null)

  const isEmailPasswordUser = user?.providerData?.some((p) => p.providerId === "password") ?? false
  const [backupEmail, setBackupEmail] = useState(() => (profile as any)?.backupEmail || "")

  useEffect(() => {
    const s = getInitialState()
    setFirstName(s.firstName)
    setLastName(s.lastName)
    setEmail(s.email)
    setPayRate(s.payRate)
    setTwoFactorOn(s.twoFactorOn)
    setAvatarUrl(s.avatarUrl)
    setBackupEmail((profile as any)?.backupEmail || "")
  }, [getInitialState])

  const resetForm = useCallback(() => {
    const s = getInitialState()
    setFirstName(s.firstName)
    setLastName(s.lastName)
    setEmail(s.email)
    setPayRate(s.payRate)
    setTwoFactorOn(s.twoFactorOn)
    setAvatarUrl(s.avatarUrl)
    setBackupEmail((profile as any)?.backupEmail || "")
    setSaveStatus("idle")
    setSaveMessage(null)
  }, [getInitialState])

  async function handleSave() {
    if (!user) return
    setSaveBusy(true)
    setSaveMessage(null)
    try {
      const trimmed = payRate.trim()
      const parsed = parseFloat(trimmed)
      await patchProfileSettingsWithBackend(user, {
        firstName,
        lastName,
        payRateUsdPerHour: trimmed === "" || isNaN(parsed) ? null : parsed,
        twoFactorEnabled: twoFactorOn,
      })
      await refreshProfile()
      setSaveStatus("saved")
      setTimeout(() => setSaveStatus("idle"), 2000)
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "Could not save profile.")
    } finally {
      setSaveBusy(false)
    }
  }

  function handleDeleteAccount() {
    if (window.confirm("Delete your account? This cannot be undone.")) logout()
  }

  async function onAvatarFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file || !file.type.startsWith("image/") || !user) return
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarMessage("Image is too large (max ~2.4 MB).")
      return
    }
    setAvatarBusy(true)
    setAvatarMessage(null)
    const preview = URL.createObjectURL(file)
    setAvatarUrl(preview)
    try {
      const uploaded = await uploadProfileAvatarWithBackend(user, file)
      await refreshProfile()
      setAvatarUrl(uploaded?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${getInitials(displayName)}`)
    } catch (err) {
      setAvatarUrl(getInitialState().avatarUrl)
      setAvatarMessage(err instanceof Error ? err.message : "Could not upload picture.")
    } finally {
      URL.revokeObjectURL(preview)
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
      setAvatarUrl(cleared?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${getInitials(displayName)}`)
    } catch (err) {
      setAvatarMessage(err instanceof Error ? err.message : "Could not remove picture.")
    } finally {
      setAvatarBusy(false)
    }
  }

  const inputCls = cn(
    "w-full rounded-lg border px-3 py-2.5 text-sm transition-colors placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400",
    isDark ? "border-white/10 bg-[#151b2d] text-[#dce1fb]" : "border-slate-200 bg-white text-slate-700",
  )

  const labelCls = cn(
    "mb-1.5 block text-[10px] font-bold uppercase tracking-wider",
    isDark ? "text-[#bccbb9]" : "text-slate-400",
  )

  const sideBtn = cn(
    "w-full rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors flex items-center justify-center gap-2",
    isDark
      ? "border-white/10 bg-[#151b2d] text-[#dce1fb] hover:bg-[#252b3d]"
      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
  )

  const card = isDark ? "border-white/10 bg-[#191f31]/80" : "border-slate-100 bg-white"
  const muted = isDark ? "text-[#bccbb9]" : "text-slate-500"
  const title = isDark ? "text-[#dce1fb]" : "text-slate-800"

  return (
    <div className={cn("flex h-full min-h-0 w-full flex-col", isDark ? "bg-[#101417]" : "bg-slate-50/40")}>
      <div
        className="mx-auto flex w-full min-h-0 max-w-[1200px] flex-1 flex-col gap-6 overflow-y-auto px-5 py-5 sm:gap-7 sm:px-6 sm:py-6 lg:flex-row"
        style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}
      >
        {/* Left sidebar */}
        <aside className="flex w-full shrink-0 flex-col items-center justify-start lg:w-72 lg:justify-center">
          <div className="flex flex-col items-center gap-4 w-full">
            <div
              className={cn(
                "flex h-[clamp(10rem,34vw,12rem)] w-[clamp(10rem,34vw,12rem)] items-center justify-center overflow-hidden rounded-full border-4 shadow-md sm:h-[clamp(11.5rem,30vw,14rem)] sm:w-[clamp(11.5rem,30vw,14rem)] lg:h-[clamp(12rem,30vh,15rem)] lg:w-[clamp(12rem,30vh,15rem)]",
                isDark ? "border-[#3d4a3d]/50 bg-[#6b38d4]/30" : "border-white bg-violet-100",
              )}
            >
              <UserAvatarImage src={avatarUrl} alt="Profile" className="h-full w-full object-cover" />
            </div>

            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onAvatarFile} />

            <button
              type="button"
              disabled={avatarBusy || !user}
              onClick={() => fileInputRef.current?.click()}
              className="text-sm font-semibold text-blue-500 hover:text-blue-600 disabled:pointer-events-none disabled:opacity-50"
            >
              {avatarBusy ? "Working…" : "Change picture"}
            </button>

            {avatarMessage && (
              <p className={cn("text-center text-xs", isDark ? "text-amber-200/90" : "text-amber-700")}>
                {avatarMessage}
              </p>
            )}
          </div>

          <div className="mt-4 flex w-full max-w-sm flex-col gap-2.5 sm:mt-6">
            <button
              type="button"
              disabled={avatarBusy || !user || !profile?.avatarStoragePath}
              title={!profile?.avatarStoragePath ? "Only pictures you uploaded here can be removed." : undefined}
              onClick={() => void onDeleteUploadedAvatar()}
              className={cn(sideBtn, "disabled:pointer-events-none disabled:opacity-50")}
            >
              <ImageIcon className="h-4 w-4 opacity-70" />
              Delete uploaded picture
            </button>
            <button type="button" className={cn(sideBtn, "disabled:pointer-events-none disabled:opacity-50")} disabled={!isEmailPasswordUser}>
              <Mail className="h-4 w-4 opacity-70" />
              Change email
            </button>
            <button type="button" className={sideBtn}>
              <KeyRound className="h-4 w-4 opacity-70" />
              Change password
            </button>
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete account
            </button>
          </div>
        </aside>

        {/* Right form */}
        <div className="min-w-0 flex-1 flex flex-col justify-start">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <h1 className={cn("text-xl font-bold tracking-tight sm:text-2xl", title)}>Edit account</h1>
            <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:items-end sm:gap-2 md:flex-row md:items-center">
              {saveMessage && (
                <p className={cn("max-w-xs text-left text-xs sm:text-right", isDark ? "text-amber-200/90" : "text-amber-700")}>
                  {saveMessage}
                </p>
              )}
              <div className="flex w-full items-center gap-2 sm:w-auto">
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
                  className="flex-1 rounded-lg bg-blue-500 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-600 disabled:pointer-events-none disabled:opacity-50 sm:flex-none"
                >
                  {saveBusy ? "Saving…" : saveStatus === "saved" ? "Saved ✓" : "Save"}
                </button>
              </div>
            </div>
          </div>

          <div className={cn("rounded-2xl border p-5 shadow-sm sm:p-7 lg:p-8", card)}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelCls}>First name</label>
                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Last name</label>
                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className={inputCls} />
              </div>
            </div>

            <div className="mt-5">
              <label className={labelCls}>Email</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={cn(inputCls, "flex-1")}
                  disabled={!isEmailPasswordUser}
                />
                {isEmailPasswordUser && (
                  <button
                    type="button"
                    className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-blue-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#151b2d] dark:hover:bg-[#252b3d] sm:self-auto"
                  >
                    Change
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {!isEmailPasswordUser && (
                <div>
                  <label className={labelCls}>Backup email</label>
                  <input
                    type="email"
                    value={backupEmail}
                    onChange={(e) => setBackupEmail(e.target.value)}
                    placeholder="Enter a backup email"
                    className={cn(inputCls, "w-full sm:max-w-xs")}
                  />
                </div>
              )}

              <div>
                <label className={labelCls}>Pay rate</label>
                <div className={cn(
                  "flex w-full rounded-lg border transition-colors focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-400 sm:max-w-xs",
                  isDark ? "border-white/10" : "border-slate-200",
                )}>
                  <input
                    type="number"
                    value={payRate}
                    onChange={(e) => setPayRate(e.target.value)}
                    placeholder="Rate"
                    className={cn(
                      "min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-0 rounded-l-lg",
                      isDark ? "text-[#dce1fb]" : "text-slate-700",
                    )}
                  />
                  <span
                    className={cn(
                      "flex items-center whitespace-nowrap border-l px-3 py-2 text-sm rounded-r-lg",
                      isDark ? "border-white/10 bg-[#151b2d] text-[#bccbb9]" : "border-slate-200 bg-slate-100 text-slate-500",
                    )}
                  >
                    USD/hr
                  </span>
                </div>
              </div>
            </div>

            <div className={cn("mt-6 border-t pt-5", isDark ? "border-white/10" : "border-slate-100")}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <p className={cn("text-[10px] font-bold uppercase tracking-wider", muted)}>
                    Manage two-factor authentication
                  </p>
                  <p className={cn("mt-2 max-w-xl text-sm leading-relaxed", muted)}>
                    Two-factor authentication is an extra layer of security that requires you to enter a code from your phone
                    when logging into your account from an untrusted device.
                  </p>
                </div>
                <div className="shrink-0 sm:pt-0.5">
                  <TwoFactorToggle value={twoFactorOn} onValueChange={setTwoFactorOn} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end sm:hidden">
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