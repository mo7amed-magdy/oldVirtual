"use client"

import { UserAvatarImage } from "@/components/Desktop-APP/ui/user-avatar-image"
import { cn } from "@/lib/utils"
import type { Member } from "@/types/people/members"

function isImageSrc(value: string | undefined): boolean {
  if (!value) return false
  return value.startsWith("http://") || value.startsWith("https://") || value.startsWith("data:image")
}

export function MemberAvatar({
  member,
  size = "sm",
  className,
}: {
  member: Member
  size?: "sm" | "md"
  className?: string
}) {
  const dim = size === "sm" ? "w-6 h-6 text-[10px]" : "w-8 h-8 text-xs"
  const src = member.avatarUrl || (isImageSrc(member.avatar) ? member.avatar : "")

  if (src) {
    return (
      <UserAvatarImage
        src={src}
        alt={member.name}
        className={cn("rounded-full shrink-0 object-cover", dim, className)}
      />
    )
  }

  return (
    <div
      className={cn(
        "rounded-full flex items-center justify-center font-bold text-white shrink-0",
        dim,
        className,
      )}
      style={{ backgroundColor: member.avatarColor }}
    >
      {member.avatar}
    </div>
  )
}
