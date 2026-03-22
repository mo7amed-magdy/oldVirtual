"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { Topbar } from "@/components/topbar"
import { DashboardContainer } from "@/components/dashboard/dashboard-container"
import { TimesheetsViewEdit } from "@/components/timesheets/view-edit"
import { TimesheetsApprovals } from "@/components/timesheets/approvals"
import { ActivityScreenshots } from "@/components/activity/screenshots"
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
import { ActivityApps } from "@/components/activity/apps"
import { ActivityURLs } from "@/components/activity/urls"

export default function Home() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [activeItem, setActiveItem] = useState("dashboard")

  const renderContent = () => {
    switch (activeItem) {
      case "dashboard":
        return <DashboardContainer />
      case "timesheets-view":
        return <TimesheetsViewEdit />
      case "timesheets-approvals":
        return <TimesheetsApprovals />
      case "activity-screenshots":
        return <ActivityScreenshots />
      case "activity-apps":
        return <ActivityApps />
      case "activity-urls":
        return <ActivityURLs />
      case "pm-projects":
        return <Projects />
      case "pm-tasks":
        return <Tasks />
      case "pm-clients":
        return <Clients />
      case "reports-time":
        return <TimeAndActivityReport />
      case "people-members":
        return <MembersPage />
      case "people-teams": 
        return <TeamsPage />
      case "financials-create": 
        return <CreatePaymentsPage />
      case "financials-records":
        return <PaymentRecordsPage />
      case "financials-invoices":
        return <InvoicesPage />
        case "financials-expenses":
        return <ExpensesPage />
      default:
        return <DashboardContainer />
    }
  }

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        activeItem={activeItem}
        onNavigate={setActiveItem}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}
