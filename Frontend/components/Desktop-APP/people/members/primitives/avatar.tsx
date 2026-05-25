"use client"

import { cn } from "@/lib/utils"
import { UserAvatarImage } from "@/components/Desktop-APP/ui/user-avatar-image"

function isImageSrc(value: string | undefined): boolean {
  if (!value) return false
  return value.startsWith("http://") || value.startsWith("https://") || value.startsWith("data:image")
}

export function Avatar({
  initials,
  color,
  size = "md",
  isDark = false,
  imageUrl,
  alt,
}: {
  initials: string
  color: string
  size?: "sm" | "md" | "lg"
  isDark?: boolean
  /** Profile photo URL when available (Firebase Auth / Storage). */
  imageUrl?: string
  alt?: string
}) {
  const dim =
    size === "sm" ? "w-7 h-7 text-[10px]" : size === "lg" ? "w-10 h-10 text-sm" : "w-8 h-8 text-xs"
  const src = imageUrl?.trim() || ""

  if (isImageSrc(src)) {
    return (
      <UserAvatarImage
        src={src}
        alt={alt ?? initials}
        className={cn("shrink-0 rounded-full object-cover", dim)}
      />
    )
  }

  return (
    <div
      className={cn("rounded-full flex items-center justify-center font-bold text-white shrink-0", dim)}
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  )
}
