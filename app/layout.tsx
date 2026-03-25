"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { Topbar } from "@/components/topbar"
import { DashboardContainer } from "@/components/dashboard/dashboard-container"
import { CommandCenter } from "@/components/dashboard/command-center"
import { ProjectManagementOverview } from "@/components/Projects/project-management-overview"
import { SettingsAllPage } from "@/components/settings/settings-all"
import { OrganizationSettingsPage } from "@/components/settings/organization-settings"
import { TimesheetsViewEdit } from "@/components/timesheets/view-edit"
import { TimesheetsApprovals } from "@/components/timesheets/approvals"
import { ActivityScreenshots } from "@/components/activity/screenshots"
import { ActivityApps } from "@/components/activity/apps"
import { ActivityURLs } from "@/components/activity/urls"
import { Projects } from "@/components/Projects/project-management"
import { Tasks } from "@/components/Projects/task-management"
import { Clients } from "@/components/Projects/client-management"
import { TimeAndActivityReport } from "@/components/reports/TimeAndActivity"
import { MembersPage } from "@/components/people/members"
import { TeamsPage } from "@/components/people/teams"
import { CreatePaymentsPage } from "@/components/financial/createpayments"
import { PaymentRecordsPage } from "@/components/financial/payementsrecords"
import { InvoicesPage } from "@/components/financial/invoices"
import { ExpensesPage } from "@/components/financial/expenses"

// ─── Placeholder for pages not yet built ─────────────────────────────────────

function Placeholder({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] gap-3">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
        <svg className="w-7 h-7 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      </div>
      <p className="text-lg font-semibold text-slate-700">{title}</p>
      <p className="text-sm text-slate-400">This page is coming soon.</p>
    </div>
  )
}

// ─── Route map ────────────────────────────────────────────────────────────────

export default function Home() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [activeItem, setActiveItem] = useState("command-center")

  function renderContent() {
    switch (activeItem) {
      // ── Dashboard
      case "command-center":
        return <CommandCenter onNavigate={setActiveItem} />
      case "general":
        return <DashboardContainer />
      case "dashboard":
        return <CommandCenter onNavigate={setActiveItem} />

      // ── Project Management Overview
      case "pm-overview":
        return <ProjectManagementOverview />

      // ── Favorites (mirrors dashboard for now)
      case "favorites":
        return <DashboardContainer />

      // ── Timesheets
      case "timesheets-view":
        return <TimesheetsViewEdit />
      case "timesheets-approvals":
        return <TimesheetsApprovals />

      // ── Activity
      case "activity-screenshots":
        return <ActivityScreenshots />
      case "activity-apps":
        return <ActivityApps />
      case "activity-urls":
        return <ActivityURLs />

      // ── Project Management
      case "pm-projects":
        return <Projects />
      case "pm-tasks":
        return <Tasks />
      case "pm-clients":
        return <Clients />
      case "calendar-timeoff":
        return <Placeholder title="Time Off Requests" />

      // ── Reports
      case "reports-time":
        return <TimeAndActivityReport />
      case "reports-daily":
        return <Placeholder title="Daily Totals (Weekly)" />
      case "reports-amounts":
        return <Placeholder title="Amounts Owed" />
      case "reports-payments":
        return <Placeholder title="Payments Report" />
      case "reports-all":
        return <Placeholder title="All Reports" />
      case "reports-custom":
        return <Placeholder title="Customized Reports" />

      // ── People
      case "people-members":
        return <MembersPage />
      case "people-teams":
        return <TeamsPage />

      // ── Financials
      case "financials-overview":
        return <Placeholder title="Financials Overview" />
      case "financials-payroll":
        return <Placeholder title="Manage Payroll" />
      case "financials-create":
        return <CreatePaymentsPage />
      case "financials-records":
        return <PaymentRecordsPage />
      case "financials-invoices":
        return <InvoicesPage />
      case "financials-expenses":
        return <ExpensesPage />

      // ── Settings
      case "settings-all":
        return <SettingsAllPage onNavigate={setActiveItem} />
      case "settings-organization":
        return <OrganizationSettingsPage onNavigate={setActiveItem} />
      case "settings-activity":
        return <Placeholder title="Activity & Tracking" />
      case "settings-integrations":
        return <Placeholder title="Integrations" />
      case "settings-billing":
        return <Placeholder title="Billing" />

      // ── Fallback
      default:
        return <DashboardContainer />
    }
  }

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(prev => !prev)}
        activeItem={activeItem}
        onNavigate={setActiveItem}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar
          activeItem={activeItem}
          onNavigate={setActiveItem}
          isCollapsed={!isSidebarCollapsed}
        />

        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}
