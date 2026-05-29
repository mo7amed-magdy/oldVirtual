import type { Member, MemberEntryAction, MemberPatchBody, MemberManageTab } from "@/types/people/members"

export interface MemberManageModalProps {
  open: boolean
  openEntry: MemberEntryAction
  member: Member
  onClose: () => void
  onPatchMember: (id: string, body: MemberPatchBody) => Promise<Member | undefined>
  onSaveProfile?: (id: string, payload: import("@/lib/api/members").MemberProfilePayload) => Promise<Member>
  onRemoveMember: (id: string) => void | Promise<void>
  onNavigate?: (id: string) => void
  allowedTabs?: MemberManageTab[]
  canSave?: boolean
}

export interface TabProps {
  member: Member
  state: MemberFormState
  setState: React.Dispatch<React.SetStateAction<MemberFormState>>
}

export interface MemberFormState {
  editFirst: string
  editLast: string
  editEmail: string
  editPersonalEmail: string
  employeeId: string
  role: Member["role"]
  payRate: string
  weeklyLimit: string
  paySegment: "pay" | "bill"
  payPeriod: string
  ableToTrack: boolean
  idleMode: "Prompt" | "Always" | "Never"
  idleTimeout: string
  manualTime: string
  requireApproval: boolean
  clientIp: string
  empJobTitle: string
  empDepartment: string
  empJobType: string
  empWorkAddress: string
  empMailing: boolean
  empEmploymentType: string
  empEmployedThrough: string
  empWorkplace: string
  empOfficePct: string
  empRemotePct: string
  empTaxInfo: string
  empAccountCode: string
  empTaxType: string
  empStartDate: string
  empEndDate: string
  empTermination: string
  empComments: string
  disableTrackingSpecificDays: boolean
  workDays: number[]
  dailyLimit: string
}

export const initialFormState: MemberFormState = {
  editFirst: "",
  editLast: "",
  editEmail: "",
  editPersonalEmail: "",
  employeeId: "",
  role: "Employee",
  payRate: "",
  weeklyLimit: "",
  paySegment: "pay",
  payPeriod: "None",
  ableToTrack: true,
  idleMode: "Never",
  idleTimeout: "5 min",
  manualTime: "Off",
  requireApproval: false,
  clientIp: "",
  empJobTitle: "",
  empDepartment: "",
  empJobType: "",
  empWorkAddress: "",
  empMailing: false,
  empEmploymentType: "",
  empEmployedThrough: "",
  empWorkplace: "",
  empOfficePct: "",
  empRemotePct: "",
  empTaxInfo: "",
  empAccountCode: "",
  empTaxType: "",
  empStartDate: "",
  empEndDate: "",
  empTermination: "",
  empComments: "",
  disableTrackingSpecificDays: false,
  workDays: [0, 1, 2, 3, 4],
  dailyLimit: "",
}