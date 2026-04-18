/**
 * Snapshot metrics for Financials overview.
 * Figures align with mock data patterns used across Create payments, Payment records,
 * Invoices, Expenses, and Manage payroll (demo UI).
 */
export const FINANCIALS_OVERVIEW_KPIS = {
  /** Sum-style “ready to pay” from hourly unpaid queue */
  readyToPayTotal: "$6,705.75",
  readyToPayMembers: 5,
  /** Approved timesheets awaiting payment run */
  approvedPayrollTotal: "$16,475.00",
  approvedPayrollMembers: 3,
  /** Payroll provider */
  payrollProvider: "Wise",
  payrollConnected: false,
  /** Payment records (all time in demo) */
  paymentsPaidCount: 3,
  paymentsPendingCount: 2,
  paymentsLastRunLabel: "Mar 16, 2026",
  paymentsVolumePaid: "$31,947.50",
  /** Invoices */
  invoicesOpenAmount: "$15,950.00",
  invoicesOpenCount: 2,
  invoicesDraftCount: 1,
  invoicesCollected30d: "$8,500.00",
  /** Expenses */
  expensesUninvoiced: "$790.30",
  expensesInvoiced: "$2,040.00",
  expensesPaidYtd: "$4,397.40",
} as const

export const FINANCIALS_OVERVIEW_RECENT_PAYMENTS = [
  { id: "PR-001", name: "March payroll – Engineering", amount: "$14,084.50", status: "Paid" as const },
  { id: "PR-003", name: "Q1 bonus payment", amount: "$25,000.00", status: "Processing" as const },
  { id: "PR-004", name: "Contractor – one-time", amount: "$3,200.00", status: "Pending" as const },
]

export const FINANCIALS_OVERVIEW_RECENT_INVOICES = [
  { number: "INV-002", client: "TechStart Inc.", total: "$3,200.00", status: "Open" as const },
  { number: "INV-003", client: "Global Retail Co.", total: "$12,750.00", status: "Open" as const },
  { number: "INV-001", client: "Acme Corporation", total: "$8,500.00", status: "Closed" as const },
]
