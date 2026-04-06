import { Sun, Moon, Monitor, User, LogOut, RefreshCw } from "lucide-react"

export const THEME_OPTIONS = [
  { label: "Light",  value: "light",  icon: Sun     },
  { label: "Dark",   value: "dark",   icon: Moon    },
  { label: "System", value: "system", icon: Monitor },
] as const

export type Theme = "light" | "dark" | "system"

export const USER_MENU = [
  { label: "Profile",     icon: User,      action: "profile",  danger: false },
  { label: "Settings",    icon: User,      action: "settings", danger: false },
  { label: "Switch user", icon: RefreshCw, action: "switch",   danger: false },
  { label: "Log out",     icon: LogOut,    action: "logout",   danger: true  },
] as const

export type UserMenuAction = "profile" | "settings" | "switch" | "logout"

export const dark = {
  aside:        "bg-[#151b2d]",
  text:         "text-[#dce1fb]",
  textMuted:    "text-[#bccbb9]",
  hover:         "hover:bg-[#191f31]/60 hover:text-[#dce1fb]",
  active:        "bg-[#191f31] text-[#dce1fb]",
  border:        "border-white/10",
  logoBg:        "bg-white/10",
  scrollTrack:  "#1a2235",
  scrollThumb:  "#3d4a3d",
  iconActive:   "text-[#4be277]",
  iconDefault:  "text-[#bccbb9]",
  itemActive:   "bg-[#191f31] text-[#4be277] font-semibold",
  itemHover:    "hover:bg-[#191f31]/60 hover:text-[#dce1fb]",
  itemInactive: "text-[#bccbb9]",
  bar:          "bg-[#4be277]",
  userCard:     "bg-[#191f31]/60",
  userMenu:     "bg-[#191f31] border border-[#3d4a3d]/40 shadow-[0_8px_40px_0_rgba(75,226,119,0.06)]",
  userMenuHead: "border-b border-[#3d4a3d]/40 bg-[#151b2d]/60",
  userMenuFoot: "border-t border-[#3d4a3d]/40 bg-[#151b2d]/40",
  sep:          "bg-[#3d4a3d]/70",
  contextMenu:  "bg-[#191f31] border-[#3d4a3d]/40",
  contextItem:  "text-[#dce1fb] hover:bg-[#2e3447]",
  addTaskFrom:  "#4be277",
  addTaskTo:    "#22c55e",
  addTaskText:  "text-[#0c1324]",
  themeActive:  "bg-[#4be277] text-[#0c1324]",
  themeInactive:"bg-[#2e3447] text-[#bccbb9] hover:bg-[#3d4a3d]/60",
  logoTitle:    "text-[#dce1fb]",
  logoSub:      "text-[#bccbb9]",
  collapseBtn:  "hover:bg-[#191f31]/80",
  hiddenBorder: "border-[#3d4a3d]/50",
}

export const light = {
  aside:        "bg-[#f0f4f8]",
  text:         "text-[#171c1f]",
  textMuted:    "text-[#171c1f]/60",
  hover:         "hover:bg-[#e4e9ed] hover:text-[#171c1f]",
  active:        "bg-[#e4e9ed] text-[#171c1f]",
  border:        "border-slate-200",
  logoBg:        "bg-slate-200",
  scrollTrack:  "#f1f5f9",
  scrollThumb:  "#cbd5e1",
  iconActive:   "text-[#6b38d4]",
  iconDefault:  "text-[#171c1f]/60",
  itemActive:   "bg-[#e4e9ed] text-[#6b38d4] font-semibold",
  itemHover:    "hover:bg-[#e4e9ed] hover:text-[#171c1f]",
  itemInactive: "text-[#171c1f]/60",
  bar:          "bg-[#6b38d4]",
  userCard:     "bg-[#f6fafe]",
  userMenu:     "bg-[#f6fafe] shadow-xl",
  userMenuHead: "border-b border-[#e4e9ed] bg-[#f6fafe]",
  userMenuFoot: "border-t border-[#e4e9ed] bg-[#f6fafe]",
  sep:          "bg-[#e4e9ed]",
  contextMenu:  "bg-[#f6fafe] shadow-xl",
  contextItem:  "text-[#171c1f] hover:bg-[#e4e9ed]",
  addTaskFrom:  "#6b38d4",
  addTaskTo:    "#8b5cf6",
  addTaskText:  "text-white",
  themeActive:  "bg-[#6b38d4] text-white",
  themeInactive:"bg-[#f6fafe] text-[#171c1f] hover:bg-[#e4e9ed]",
  logoTitle:    "text-[#171c1f]",
  logoSub:      "text-[#171c1f]/60",
  collapseBtn:  "hover:bg-[#e4e9ed]",
  hiddenBorder: "border-[#e4e9ed]",
}

export type ThemeColors = typeof dark | typeof light
