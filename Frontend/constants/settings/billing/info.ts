// ─── Billing Constants ────────────────────────────────────────────────────────

export const ADD_ONS = [
  {
    name: "More screenshots",
    badge: "MORE SCREENSHOTS",
    price: "$3",
    per: "/ seat / month",
    active: false,
    free: false,
    colSpan: "lg:col-span-3",
    headline: "Main features",
    headlineUnderPrice: true,           // render headline below the price block
    features: [
      "Allow up to 10 screenshots every 10 minutes for team members",
      "Includes all secondary monitors in use",
    ],
    cta: "Add add-on",
  },
  {
    name: "Insights",
    badge: "INSIGHTS",
    price: "$3",
    per: "/ seat / month",
    active: false,
    free: false,
    colSpan: "lg:col-span-5",
    headline: "Hubstaff's workforce analytics solution:",
    priceInHeader: true,                // render price between badge-row and button
    featuresColumns: 2,                 // two-column feature list
    features: [
      "Unusual activity detection",
      "Unproductive apps & URLs",
      "Team leaderboard",
      "Smart notifications",
      "Focus & meeting time",
      "Core, non-core and unproductive work",
    ],
    cta: "Add add-on",
  },
  {
    name: "Locations",
    badge: "LOCATIONS",
    price: "$4",
    per: "/ seat / month",
    active: false,
    free: false,
    colSpan: "lg:col-span-4",
    headline: "Main features",
    features: [
      "Location tracking on mobile",
      "Job sites with geofences",
      "Work orders",
      "Jobs",
    ],
    cta: "Add add-on",
  },
  {
    name: "Tasks",
    badge: "TASKS",
    price: null,
    per: null,
    active: true,
    free: true,
    colSpan: "lg:col-span-4",
    headline: "Main features",
    featuresColumns: 2,                 // two-column feature list
    features: ["Kanban", "Timeline", "Comments", "Start/Due Dates", "Attachments"],
    cta: "Remove add-on",
    ctaOutline: true,
  },
  {
    name: "Silent app",
    badge: "SILENT APP",
    price: "$3",
    per: "/ seat / month",
    active: false,
    free: false,
    colSpan: "lg:col-span-5",
    headline: "Main features",
    features: [
      "Track time and activity in the background on company-owned devices.",
      "Auto start/stop time tracking policies.",
    ],
    cta: "Try it for free",
    extra: "Learn more",
  },
  {
    name: "Data retention",
    badge: "DATA RETENTION",
    price: "$2",
    per: "/ seat / month",
    active: false,
    free: false,
    colSpan: "lg:col-span-3",
    headline: "Main features",
    features: [
      "This add-on extends data retention within Hubstaff from 3 to 6 years.",
    ],
    extra: "View the list of included data",
    cta: "Add add-on",
  },
] as const

// Make a mutable version for state (as const gives readonly arrays)
export type AddOn = {
  name: string
  badge: string
  price: string | null
  per: string | null
  active: boolean
  free: boolean
  colSpan: string
  headline: string
  headlineUnderPrice?: boolean
  priceInHeader?: boolean
  featuresColumns?: number
  features: readonly string[]
  cta: string
  ctaOutline?: boolean
  extra?: string
}

export const BANKS = [
  { name: "Chase",             color: "#117ACA", letter: "C" },
  { name: "Mercury",           color: "#6B7280", letter: "M" },
  { name: "USAA Bank",         color: "#003087", letter: "U" },
  { name: "Bank of America",   color: "#E31837", letter: "B" },
  { name: "Navy Federal Cre.", color: "#002868", letter: "N" },
  { name: "E*TRADE",           color: "#6F2DA8", letter: "E" },
  { name: "Netspend",          color: "#F97316", letter: "N" },
  { name: "Wells Fargo",       color: "#CC0000", letter: "W" },
  { name: "Capital One",       color: "#D22730", letter: "C" },
  { name: "Santander Bank",    color: "#EA1A1A", letter: "S" },
  { name: "US Bank",           color: "#CC0000", letter: "U" },
  { name: "PNC Bank",          color: "#F58220", letter: "P" },
]

export const SAVED_CARDS = [
  { id: "1", type: "Card", last4: "9956", brand: "Visa",       expiry: "08/26", default: true  },
  { id: "2", type: "Card", last4: "4242", brand: "Mastercard", expiry: "12/27", default: false },
  { id: "3", type: "Card", last4: "1234", brand: "Amex",       expiry: "03/25", default: false },
]
