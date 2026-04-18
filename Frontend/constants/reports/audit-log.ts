import type { AuditLogRow } from "@/types/reports/audit-log"

export const AUDIT_LOG_ORG_LABEL = "TVC"

export const AUDIT_LOG_TIMEZONE_LABEL = "America/Denver"

export const AUDIT_LOG_DEMO_ROWS: AuditLogRow[] = [
  {
    id: "1862185716",
    date: "2026-04-09",
    author: "System",
    timeLabel: "7:03:38 pm",
    action: "Updated",
    actionKind: "updated",
    object: "Org setting",
    member: "—",
    detail: "Update outstanding invoices was performed on Organization",
  },
  {
    id: "1862185420",
    date: "2026-04-09",
    author: "Sarah Johnson",
    timeLabel: "2:15:10 pm",
    action: "Created",
    actionKind: "created",
    object: "Project",
    member: "Mike Chen",
    detail: "Project “API Development” was created",
  },
  {
    id: "1862100099",
    date: "2026-04-04",
    author: "System",
    timeLabel: "9:12:00 am",
    action: "Updated",
    actionKind: "updated",
    object: "Member",
    member: "Lisa Wang",
    detail: "Email address was changed",
  },
]
