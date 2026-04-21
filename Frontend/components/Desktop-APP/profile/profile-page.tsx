"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Mail, KeyRound, Trash2, ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { useAuth } from "@/components/Desktop-APP/auth-context"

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

export function ProfilePage({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { isDark } = useTheme()
  const { user, logout } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const displayName = user?.displayName || ""
  const nameParts = displayName.split(" ")
  const initialFirstName = nameParts[0] || ""
  const initialLastName = nameParts.slice(1).join(" ") || ""
  const initialEmail = user?.email || ""
  const initialAvatar = user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${getInitials(displayName)}`

  const [firstName, setFirstName] = useState(initialFirstName)
  const [lastName, setLastName] = useState(initialLastName)
  const [email, setEmail] = useState(initialEmail)
  const [payRate, setPayRate] = useState("")
  const [twoFactorOn, setTwoFactorOn] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState(initialAvatar)
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved">("idle")

  useEffect(() => {
    setFirstName(initialFirstName)
    setLastName(initialLastName)
    setEmail(initialEmail)
    setAvatarUrl(initialAvatar)
  }, [initialFirstName, initialLastName, initialEmail, initialAvatar])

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
    setPayRate("")
    setTwoFactorOn(false)
    setAvatarUrl(initialAvatar)
    setSaveStatus("idle")
  }, [initialFirstName, initialLastName, initialEmail, initialAvatar])

  function handleSave() {
    setSaveStatus("saved")
    window.setTimeout(() => setSaveStatus("idle"), 2000)
  }

  function handleDeleteAccount() {
    if (
      typeof window !== "undefined" &&
      window.confirm("Delete your account? This cannot be undone.")
    ) {
      logout()
    }
  }

  function onAvatarFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !file.type.startsWith("image/")) return
    const url = URL.createObjectURL(file)
    setAvatarUrl(url)
    e.target.value = ""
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
            <img src={avatarUrl} alt="Profile" className="h-full w-full object-cover" />
          </div>

          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onAvatarFile} />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-3 text-sm font-semibold text-blue-500 hover:text-blue-600"
          >
            Change picture
          </button>

          <div className="mt-5 flex w-full max-w-[240px] flex-col gap-2 sm:max-w-none">
            <button type="button" className={sideBtn}>
              <span className="flex items-center justify-center gap-2">
                <ImageIcon className="h-4 w-4 opacity-70" />
                Delete picture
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
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetForm}
                className={cn(
                  "rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                  isDark ? "border-white/10 text-[#dce1fb] hover:bg-white/5" : "border-slate-200 text-slate-700 hover:bg-slate-50",
                )}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-600"
              >
                {saveStatus === "saved" ? "Saved" : "Save"}
              </button>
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
