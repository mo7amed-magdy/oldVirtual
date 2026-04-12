/** Reports hub routes that render StandardReportLayout + empty state (shift-attendance chrome). */

export const SHIFT_STYLE_HUB_REPORTS: Record<
  string,
  { title: string; exportFileBaseName: string }
> = {
  "reports-payments": { title: "Payments report", exportFileBaseName: "payments" },
  "reports-budgets": { title: "Budgets and limits report", exportFileBaseName: "budgets-limits" },
  "reports-weekly-limits": { title: "Weekly limits report", exportFileBaseName: "weekly-limits" },
  "reports-daily-limits": { title: "Daily limits report", exportFileBaseName: "daily-limits" },
  "reports-client-budgets": { title: "Client budgets report", exportFileBaseName: "client-budgets" },
  "reports-time-off-balances": { title: "Time off balances report", exportFileBaseName: "time-off-balances" },
  "reports-time-off-transactions": {
    title: "Time off transactions report",
    exportFileBaseName: "time-off-transactions",
  },
  "reports-client-invoices": { title: "Client invoices report", exportFileBaseName: "client-invoices" },
  "reports-team-invoices": { title: "Team invoices report", exportFileBaseName: "team-invoices" },
  "reports-client-invoices-aging": {
    title: "Client invoices aging report",
    exportFileBaseName: "client-invoices-aging",
  },
  "reports-team-invoices-aging": {
    title: "Team invoices aging report",
    exportFileBaseName: "team-invoices-aging",
  },
  "reports-shift-attendance": { title: "Shift attendance report", exportFileBaseName: "shift-attendance" },
}
