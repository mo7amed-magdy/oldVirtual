//app/page.tsx
"use client"

import { useState } from "react"
import { useTheme } from "@/components/Dashboard-App/theme-context"
import { useAuth } from "@/components/Dashboard-App/auth-context"
import { cn } from "@/lib/utils"
import HomePage from "@/components/outer-webpages/home"
import { Sidebar } from "@/components/Dashboard-App/sidebar"
import { Topbar } from "@/components/Dashboard-App/topbar"
import { DashboardContainer } from "@/components/Dashboard-App/dashboard/dashboard-container/index"
import { CommandCenter } from "@/components/Dashboard-App/dashboard/command-center/index"
import { ProjectManagementOverview } from "@/components/Dashboard-App/Projects/Overview"
import { SettingsAllPage } from "@/components/Dashboard-App/settings/settings-all"
import OrganizationSettingsPage from "@/components/Dashboard-App/settings/organization/sections/main"
import MembersSettings from "@/components/Dashboard-App/settings/members/sections/members"
import SchedulesSettings from "@/components/Dashboard-App/settings/general/sections/schedules"
import { BillingPage } from "@/components/Dashboard-App/settings/billing/billing"
import { IntegrationsSettingsPage } from "@/components/Dashboard-App/settings/integrations/integrations-page"
import { PoliciesSettingsPage } from "@/components/Dashboard-App/settings/policy/policies-settings-page"
import { EnterpriseSecuritySettingsPage } from "@/components/Dashboard-App/settings/enterprise-security/enterprise-security-page"
import { SubscriptionPlans } from "@/components/Dashboard-App/settings/billing/sections/plans"
import { TimesheetsViewEdit } from "@/components/Dashboard-App/timesheets/view-edit"
import { TimesheetsApprovalsContent } from "@/components/Dashboard-App/timesheets/approvals"
import { ActivityScreenshots } from "@/components/Dashboard-App/activity/screenshots"
import { ActivityAppsContent } from "@/components/Dashboard-App/activity/apps"
import { ActivityURLsContent } from "@/components/Dashboard-App/activity/urls"
import { Projects } from "@/components/Dashboard-App/Projects/project-management"
import { Tasks } from "@/components/Dashboard-App/Projects/task-management"
import { Clients } from "@/components/Dashboard-App/Projects/client-management"
import { TimeOffRequestsPage } from "@/components/Dashboard-App/Projects/time-off-requests-page"
import { TimeAndActivityReport } from "@/components/Dashboard-App/reports/TimeAndActivity"
import { AmountsOwedReport } from "@/components/Dashboard-App/reports/AmountsOwed"
import { DailyTotalsReport } from "@/components/Dashboard-App/reports/DailyTotals"
import { ReportsAllPage } from "@/components/Dashboard-App/reports/reports-all-page"
import { WorkSessionsReport } from "@/components/Dashboard-App/reports/WorkSessions"
import { MembersPage } from "@/components/Dashboard-App/people/members"
import { TeamsPage } from "@/components/Dashboard-App/people/teams"
import { CreatePaymentsPage } from "@/components/Dashboard-App/financial/createpayments"
import { PaymentRecordsPage } from "@/components/Dashboard-App/financial/payementsrecords"
import { InvoicesPage } from "@/components/Dashboard-App/financial/invoices"
import { ExpensesReportContent } from "@/components/Dashboard-App/financial/expenses"
import { ReportEmptyState, StandardReportLayout } from "@/components/Dashboard-App/reports/standard-report-layout"
import { ManualTimeEditsReport } from "@/components/Dashboard-App/reports/manual-time-edits-report"
import { WorkBreaksReport } from "@/components/Dashboard-App/reports/work-breaks-report"
import { AuditLogReport } from "@/components/Dashboard-App/reports/AuditLog"
import { ManagePayrollPage } from "@/components/Dashboard-App/financial/manage-payroll"
import { FinancialsOverviewPage } from "@/components/Dashboard-App/financial/financials-overview-page"
import { SHIFT_STYLE_HUB_REPORTS } from "@/constants/reports/hub-shift-style-reports"
import { ProjectBudgetsReport } from "@/components/Dashboard-App/reports/project-budgets/project-budgets-report"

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
    case "timesheets-approvals":
      return (
        <StandardReportLayout
          title="Timesheet approvals report"
          titleTone="muted"
          onNavigate={setActiveItem}
          exportFileBaseName="timesheet-approvals"
        >
          <TimesheetsApprovalsContent />
        </StandardReportLayout>
      )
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
    case "people-members": return <MembersPage />
    case "people-teams":   return <TeamsPage />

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
    case "settings-activity":     return <Placeholder title="Activity & Tracking" />
    case "settings-integrations": return <IntegrationsSettingsPage />
    case "settings-policies":     return <PoliciesSettingsPage />
    case "settings-enterprise-security": return <EnterpriseSecuritySettingsPage />
    case "settings-billing":      return <BillingPage onNavigate={setActiveItem} />

    // Sub-page: topbar shows  Settings › Billing › Subscription Plans
    case "settings-billing-plans": return <SubscriptionPlans onNavigate={setActiveItem} />

    default: return <DashboardContainer onNavigate={setActiveItem} />
  }
}

export default function Home() {
  const { isLoggedIn } = useAuth()

  if (!isLoggedIn) {
    return <HomePage />
  }

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [activeItem, setActiveItem] = useState("command-center")
  const { isDark } = useTheme()

  return (
    <div className={cn(
      "flex h-screen overflow-hidden transition-colors duration-300",
      isDark ? "bg-[#151b2d]" : "bg-[#f0f4f8]"
    )}>
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(p => !p)}
        activeItem={activeItem}
        onNavigate={setActiveItem}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar
          activeItem={activeItem}
          onNavigate={setActiveItem}
          isCollapsed={!isSidebarCollapsed}
        />
        <main className="flex-1 overflow-hidden w-full p-8">
          <div className={cn(
            "w-full h-full max-w-full rounded-3xl p-8 overflow-y-auto scrollbar-hide transition-colors duration-300",
            isDark
              ? "bg-[#101417] shadow-[0_8px_40px_0_rgba(75,226,119,0.04)]"
              : "bg-[#ffffff] shadow-lg"
          )}>
            {renderContent(activeItem, setActiveItem)}
          </div>
        </main>
      </div>
    </div>
  )
}
