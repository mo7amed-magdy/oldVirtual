//app/page.tsx
"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { useAuth } from "@/components/Desktop-APP/auth-context"
import { getMembers } from "@/lib/api/members"
import { CompleteRegistrationGate } from "@/components/Desktop-APP/auth/complete-registration-gate"
import { useBodyScrollLock } from "@/components/Desktop-APP/auth/use-body-scroll-lock"
import { InviteAcceptForm } from "@/components/Desktop-APP/people/invite-accept-form"
import DesktopAuthPage from "@/components/Desktop-APP/Auth-page/auth-webpage"
import { cn } from "@/lib/utils"
import { Sidebar } from "@/components/Desktop-APP/sidebar"
import { Topbar } from "@/components/Desktop-APP/topbar"
import { DashboardContainer } from "@/components/Desktop-APP/dashboard/dashboard-container/index"
import { CommandCenter } from "@/components/Desktop-APP/dashboard/command-center/index"
import { ProjectManagementOverview } from "@/components/Desktop-APP/Projects/Overview"
import { SettingsAllPage } from "@/components/Desktop-APP/settings/settings-all"
import OrganizationSettingsPage from "@/components/Desktop-APP/settings/organization/sections/main"
import MembersSettings from "@/components/Desktop-APP/settings/members/sections/members"
import SchedulesSettings from "@/components/Desktop-APP/settings/general/sections/schedules"
import { BillingPage } from "@/components/Desktop-APP/settings/billing/billing"
import { IntegrationsSettingsPage } from "@/components/Desktop-APP/settings/integrations/integrations-page"
import { PoliciesSettingsPage } from "@/components/Desktop-APP/settings/policy/policies-settings-page"
import { EnterpriseSecuritySettingsPage } from "@/components/Desktop-APP/settings/enterprise-security/enterprise-security-page"
import { ActivityTrackingSettingsPage } from "@/components/Desktop-APP/settings/activity-tracking/activity-tracking-page"
import { SubscriptionPlans } from "@/components/Desktop-APP/settings/billing/sections/plans"
import { TimesheetsViewEdit } from "@/components/Desktop-APP/timesheets/view-edit"
import { TimesheetsApprovalsContent } from "@/components/Desktop-APP/timesheets/approvals"
import { ActivityScreenshots } from "@/components/Desktop-APP/activity/screenshots"
import { ActivityAppsContent } from "@/components/Desktop-APP/activity/apps"
import { ActivityURLsContent } from "@/components/Desktop-APP/activity/urls"
import { Projects } from "@/components/Desktop-APP/Projects/project-management"
import { Tasks } from "@/components/Desktop-APP/Projects/task-management"
import { Clients } from "@/components/Desktop-APP/Projects/client-management"
import { TimeOffRequestsPage } from "@/components/Desktop-APP/Projects/time-off-requests-page"
import { TimeAndActivityReport } from "@/components/Desktop-APP/reports/TimeAndActivity"
import { AmountsOwedReport } from "@/components/Desktop-APP/reports/AmountsOwed"
import { DailyTotalsReport } from "@/components/Desktop-APP/reports/DailyTotals"
import { ReportsAllPage } from "@/components/Desktop-APP/reports/reports-all-page"
import { WorkSessionsReport } from "@/components/Desktop-APP/reports/WorkSessions"
import { MembersPage } from "@/components/Desktop-APP/people/members"
import { MemberTreePage } from "@/components/Desktop-APP/people/members/pages/member-tree-page"
import { ProfilePage } from "@/components/Desktop-APP/profile/profile-page"
import { TeamsPage } from "@/components/Desktop-APP/people/teams"
import { CreatePaymentsPage } from "@/components/Desktop-APP/financial/createpayments"
import { PaymentRecordsPage } from "@/components/Desktop-APP/financial/payementsrecords"
import { InvoicesPage } from "@/components/Desktop-APP/financial/invoices"
import { ExpensesReportContent } from "@/components/Desktop-APP/financial/expenses"
import { ReportEmptyState, StandardReportLayout } from "@/components/Desktop-APP/reports/standard-report-layout"
import { ManualTimeEditsReport } from "@/components/Desktop-APP/reports/manual-time-edits-report"
import { WorkBreaksReport } from "@/components/Desktop-APP/reports/work-breaks-report"
import { AuditLogReport } from "@/components/Desktop-APP/reports/AuditLog"
import { ManagePayrollPage } from "@/components/Desktop-APP/financial/manage-payroll"
import { FinancialsOverviewPage } from "@/components/Desktop-APP/financial/financials-overview-page"
import { SHIFT_STYLE_HUB_REPORTS } from "@/constants/reports/hub-shift-style-reports"
import { ProjectBudgetsReport } from "@/components/Desktop-APP/reports/project-budgets/project-budgets-report"

function Placeholder({ title }: { title: string }) {
  const { isDark } = useTheme()
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] gap-3">
      <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center", isDark ? "bg-[#191f31]" : "bg-slate-100")}>
        <svg className={cn("w-7 h-7", isDark ? "text-[#3d4a3d]" : "text-slate-300")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <rect x="3"  y="3"  width="7" height="7" rx="1" />
          <rect x="14" y="3"  width="7" height="7" rx="1" />
          <rect x="3"  y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      </div>
      <p className={cn("text-lg font-semibold", isDark ? "text-[#dce1fb]" : "text-slate-700")}>{title}</p>
      <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-400")}>This page is coming soon.</p>
    </div>
  )
}

function renderContent(activeItem: string, setActiveItem: (id: string) => void) {
  if (activeItem === "reports-project-budgets") {
    return <ProjectBudgetsReport onNavigate={setActiveItem} />
  }

  const shiftStyle = SHIFT_STYLE_HUB_REPORTS[activeItem]
  if (shiftStyle) {
    return (
      <StandardReportLayout
        title={shiftStyle.title}
        onNavigate={setActiveItem}
        exportFileBaseName={shiftStyle.exportFileBaseName}
      >
        <ReportEmptyState />
      </StandardReportLayout>
    )
  }

  switch (activeItem) {
    case "command-center": return <CommandCenter onNavigate={setActiveItem} />
    case "general":        return <DashboardContainer onNavigate={setActiveItem} />
    case "dashboard":      return <CommandCenter onNavigate={setActiveItem} />
    case "pm-overview":    return <ProjectManagementOverview />
    case "favorites":      return <DashboardContainer onNavigate={setActiveItem} />

    case "timesheets-view":      return <TimesheetsViewEdit />
    case "timesheets-approvals": return <TimesheetsApprovalsContent />
    case "reports-timesheet-approvals":
      return (
        <StandardReportLayout
          title="Timesheet approvals report"
          titleTone="muted"
          onNavigate={setActiveItem}
          exportFileBaseName="timesheet-approvals"
        >
          <ReportEmptyState />
        </StandardReportLayout>
      )

    case "activity-screenshots": return <ActivityScreenshots />
    case "activity-apps":
      return (
        <StandardReportLayout
          title="Apps & URLs report"
          titleTone="muted"
          onNavigate={setActiveItem}
          exportFileBaseName="apps-urls"
        >
          <ActivityAppsContent />
        </StandardReportLayout>
      )
    case "reports-apps-urls":
      return (
        <StandardReportLayout
          title="Apps & URLs report"
          titleTone="muted"
          onNavigate={setActiveItem}
          exportFileBaseName="apps-urls"
        >
          <ReportEmptyState />
        </StandardReportLayout>
      )
    case "activity-urls":
      return (
        <StandardReportLayout
          title="URLs report"
          titleTone="muted"
          onNavigate={setActiveItem}
          exportFileBaseName="urls"
        >
          <ActivityURLsContent />
        </StandardReportLayout>
      )

    case "pm-projects": return <Projects />
    case "pm-tasks":    return <Tasks />
    case "pm-clients":  return <Clients />
    case "calendar-timeoff": return <TimeOffRequestsPage onNavigate={setActiveItem} />

    case "reports-time":     return <TimeAndActivityReport />
    case "reports-daily":    return <DailyTotalsReport />
    case "reports-amounts":  return <AmountsOwedReport />
    case "reports-all":      return <ReportsAllPage onNavigate={setActiveItem} />
    case "reports-custom":   return <Placeholder title="Customized Reports" />
    case "reports-work-sessions": return <WorkSessionsReport onNavigate={setActiveItem} />
    case "reports-manual-edits": return <ManualTimeEditsReport onNavigate={setActiveItem} />
    case "reports-work-breaks": return <WorkBreaksReport onNavigate={setActiveItem} />
    case "reports-audit": return <AuditLogReport onNavigate={setActiveItem} />
    case "people-members": return <MembersPage onNavigate={setActiveItem} />
    case "people-members-tree": return <MemberTreePage />
    case "people-teams":   return <TeamsPage />
    case "profile":        return <ProfilePage onNavigate={setActiveItem} />

    case "financials-overview": return <FinancialsOverviewPage onNavigate={setActiveItem} />
    case "financials-payroll":  return <ManagePayrollPage onNavigate={setActiveItem} />
    case "financials-create":   return <CreatePaymentsPage />
    case "financials-records":  return <PaymentRecordsPage />
    case "financials-invoices": return <InvoicesPage />
    case "financials-expenses":
      return (
        <StandardReportLayout
          title="Expenses"
          titleTone="muted"
          onNavigate={setActiveItem}
          exportFileBaseName="expenses"
        >
          <ExpensesReportContent />
        </StandardReportLayout>
      )
    case "reports-expenses":
      return (
        <StandardReportLayout
          title="Expenses"
          titleTone="muted"
          onNavigate={setActiveItem}
          exportFileBaseName="expenses"
        >
          <ReportEmptyState />
        </StandardReportLayout>
      )

    case "settings-all":          return <SettingsAllPage onNavigate={setActiveItem} />
    case "settings-organization": return <OrganizationSettingsPage onNavigate={setActiveItem} />
    case "settings-members":      return <MembersSettings onNavigate={setActiveItem} />
    case "settings-schedules":    return <SchedulesSettings onNavigate={setActiveItem} />
    case "settings-activity":     return <ActivityTrackingSettingsPage onNavigate={setActiveItem} />
    case "settings-integrations": return <IntegrationsSettingsPage />
    case "settings-policies":     return <PoliciesSettingsPage />
    case "settings-enterprise-security": return <EnterpriseSecuritySettingsPage />
    case "settings-billing":      return <BillingPage onNavigate={setActiveItem} />

    // Sub-page: topbar shows  Settings › Billing › Subscription Plans
    case "settings-billing-plans": return <SubscriptionPlans onNavigate={setActiveItem} />

    default: return <DashboardContainer onNavigate={setActiveItem} />
  }
}

function HomeClient() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [activeItem, setActiveItem] = useState("general")
  const [currentMemberRole, setCurrentMemberRole] = useState<string>("")
  const { isDark } = useTheme()
  const { isLoggedIn, loading: authLoading, profile, user } = useAuth()

  // Fetch user role and set default page
  useEffect(() => {
    if (!user?.uid || !isLoggedIn) return

    getMembers()
      .then((members) => {
        const currentMember = members.find((m: any) => m.firebaseUid === user.uid || m.email === user.email)
        const role = currentMember?.role || ""
        setCurrentMemberRole(role)

        // Check if user has privileged role
        const normalizedRole = role.toLowerCase().replace(/\s+/g, "")
        const isPrivileged =
          normalizedRole === "superadmin" ||
          normalizedRole === "admin" ||
          normalizedRole === "owner" ||
          normalizedRole === "manager" ||
          normalizedRole === "supermanager" ||
          normalizedRole === "supermanger" ||
          normalizedRole === "client"

        // Set default page based on role
        if (isPrivileged) {
          setActiveItem("command-center")
        } else {
          setActiveItem("general")
        }
      })
      .catch(() => {
        // Default to general on error
        setActiveItem("general")
      })
  }, [user?.uid, user?.email, isLoggedIn])
  const searchParams = useSearchParams()
  const router = useRouter()
  const inviteToken = searchParams.get("inviteToken")?.trim() ?? ""
  const showPasswordOverlay = isLoggedIn && Boolean(profile?.mustChangePassword) && !authLoading
  const blockScroll = showPasswordOverlay || (!isLoggedIn && Boolean(inviteToken) && !authLoading)

  useBodyScrollLock(blockScroll)

  useEffect(() => {
    if (!isLoggedIn || !inviteToken) return
    router.replace("/")
  }, [isLoggedIn, inviteToken, router])

  /** Wait for Firebase + redirect handoff; avoids treating the user as signed out while `getRedirectResult` runs. */
  if (authLoading) {
    return (
      <div
        className={cn(
          "flex min-h-dvh items-center justify-center transition-colors duration-300",
          isDark ? "bg-[#151b2d]" : "bg-[#f0f4f8]",
        )}
      >
        <p className={cn("text-sm font-medium", isDark ? "text-[#bccbb9]" : "text-slate-500")}>Loading session…</p>
      </div>
    )
  }

  if (!isLoggedIn) {
    if (inviteToken) {
      return (
        <div
          className="fixed inset-0 z-[500] flex min-h-dvh items-center justify-center overflow-y-auto bg-slate-100 p-6"
          aria-modal="true"
          role="dialog"
          aria-label="Complete your invitation"
        >
          <div className="w-full max-w-md">
            <InviteAcceptForm token={inviteToken} />
          </div>
        </div>
      )
    }
    return <DesktopAuthPage />
  }

  return (
    <div
      className={cn("relative flex h-screen overflow-hidden transition-colors duration-300", isDark ? "bg-[#151b2d]" : "bg-[#f0f4f8]")}
    >
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((p) => !p)}
        activeItem={activeItem}
        onNavigate={setActiveItem}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar activeItem={activeItem} onNavigate={setActiveItem} isCollapsed={!isSidebarCollapsed} />
        <main className="w-full flex-1 overflow-hidden p-8">
          <div
            className={cn(
              "scrollbar-hide h-full w-full max-w-full overflow-y-auto rounded-3xl p-8 transition-colors duration-300",
              isDark
                ? "bg-[#101417] shadow-[0_8px_40px_0_rgba(75,226,119,0.04)]"
                : "bg-[#ffffff] shadow-lg",
            )}
          >
            {renderContent(activeItem, setActiveItem)}
          </div>
        </main>
      </div>
      {showPasswordOverlay && (
        <div
          className="fixed inset-0 z-[500] flex items-center justify-center overflow-y-auto bg-black/50 p-6 backdrop-blur-sm"
          aria-modal="true"
          role="dialog"
          aria-labelledby="vt-must-password-title"
        >
          <div className="w-full max-w-md">
            <CompleteRegistrationGate />
          </div>
        </div>
      )}
    </div>
  )
}

function HomeLoading() {
  const { isDark } = useTheme()
  return (
    <div
      className={cn(
        "flex min-h-dvh items-center justify-center transition-colors duration-300",
        isDark ? "bg-[#151b2d]" : "bg-[#f0f4f8]",
      )}
    >
      <p className={cn("text-sm font-medium", isDark ? "text-[#bccbb9]" : "text-slate-500")}>Loading…</p>
    </div>
  )
}

export default function Home() {
  return (
    <Suspense fallback={<HomeLoading />}>
      <HomeClient />
    </Suspense>
  )
}
