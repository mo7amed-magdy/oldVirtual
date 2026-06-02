export type MemberStatus = "active" | "inactive" | "paused"
export type MemberRole =
  | "Owner"
  | "Super Admin"
  | "Admin"
  | "Super Manager"
  | "Manager"
  | "Employee L2"
  | "Employee L1"
  | "Employee L0"
  | "Client"
  | "Viewer"
  | string
export type TrackingStatus = "online" | "active" | "tracking" | "idle" | "offline"
export type InviteStatus = "Pending" | "Expired" | "Joined" | "Awaiting signup" | "Pending sign-in"

export type InviteListKind = "invite" | "pending_account"

export interface Member {
  id: string
  /** Stable UUID for this member (FK for related rows). Assigned on create or first save. */
  memberUid?: string
  /** Firebase Auth UID when this member is linked to an auth user. */
  firebaseUid?: string
  /** Raw creator marker from backend (`created_by`). */
  createdBy?: string
  /** UID of the user who created this member/group entry when available. */
  createdByUid?: string
  name: string
  email: string
  /** Work email from members row; personal email when stored separately. */
  personalEmail?: string
  /** Phone / mobile from members row or member field data. */
  phone?: string
  /** Profile photo URL (Firebase Auth / Storage) when available. */
  avatarUrl?: string
  /** Last IP observed for this member (client-reported via save). */
  lastIp?: string
  avatar: string
  avatarColor: string
  status: MemberStatus
  role: MemberRole
  /** Canonical role from Backend `member_roles` / `roles` enrichment. */
  role_name?: string
  projects: number
  payment: string
  limits: string
  trackingStatus: TrackingStatus
  dateAdded: string
  /** Number of teams this member belongs to (list view). */
  teams: number
  /** Team display names for manage modal / detail (from API `team_names`). */
  teamNames?: string[]
  weeklyLimit: string
}

export interface Invite {
  id: string
  email: string
  role: MemberRole
  teams: string
  projects: number
  payment: string
  weeklyLimit: string
  status: InviteStatus
  /** Pre-provisioned Auth users (pending_auth_members) vs email/open-link rows in `invites`. */
  listKind?: InviteListKind
}

export interface OnboardingMember {
  email: string
  createdAccount: boolean
  downloadedApp: boolean
  trackedTime: boolean
}

export type InviteFormRow = { email: string; payRate: string }
/** Sent to API (member display name). */
export type AccountFormRow = { name: string; email: string; payRate: string }
/** Local fields for create-account modal. */
export type AccountFormFields = { firstName: string; lastName: string; email: string; payRate: string }

export type AddMembersSubmission =
  | {
      mode: "invites"
      rows: InviteFormRow[]
      role: MemberRole
      projects: string[]
    }
  | {
      mode: "accounts"
      rows: AccountFormRow[]
      role: MemberRole
      projects: string[]
      sendWelcomeEmail: boolean
    }

export type MemberPatchBody = {
  name?: string
  email?: string
  payRate?: number
  weeklyLimit?: string
  role?: MemberRole
  status?: MemberStatus
  trackingStatus?: TrackingStatus
  lastIp?: string
}

export type MemberManageTab = "info" | "employment" | "roles" | "payBill" | "workLimits" | "settings"

export type MemberEntryAction =
  | "edit-info"
  | "edit-role"
  | "edit-payment"
  | "edit-limits"
  | "disable-tracking"
  | "reset-password"
  | "remove-member"

export type InvitePatchBody = { email?: string; payRate?: number; weeklyLimit?: string; role?: MemberRole }
