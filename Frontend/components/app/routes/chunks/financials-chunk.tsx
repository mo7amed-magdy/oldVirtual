"use client"

import { CreatePaymentsPage } from "@/components/financial/createpayments"
import { PaymentRecordsPage } from "@/components/financial/payementsrecords"
import { InvoicesPage } from "@/components/financial/invoices"
import { ExpensesReportContent } from "@/components/financial/expenses"
import { ManagePayrollPage } from "@/components/financial/manage-payroll"
import { FinancialsOverviewPage } from "@/components/financial/financials-overview-page"
import { StandardReportLayout } from "@/components/reports/standard-report-layout"
import type { PageChunkProps } from "../types"

export default function FinancialsChunk({ pageId, onNavigate }: PageChunkProps) {
  switch (pageId) {
    case "financials-overview":
      return <FinancialsOverviewPage onNavigate={onNavigate} />
    case "financials-payroll":
      return <ManagePayrollPage onNavigate={onNavigate} />
    case "financials-create":
      return <CreatePaymentsPage />
    case "financials-records":
      return <PaymentRecordsPage />
    case "financials-invoices":
      return <InvoicesPage />
    case "financials-expenses":
      return (
        <StandardReportLayout
          title="Expenses"
          titleTone="muted"
          onNavigate={onNavigate}
          exportFileBaseName="expenses"
        >
          <ExpensesReportContent />
        </StandardReportLayout>
      )
    default:
      return <FinancialsOverviewPage onNavigate={onNavigate} />
  }
}
