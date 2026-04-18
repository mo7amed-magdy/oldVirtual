export const INDUSTRIES = ["Technology", "Design", "Marketing", "Finance", "Healthcare"]

export const CURRENCIES = [
  "USD - United States Dollar",
  "EUR - Euro",
  "GBP - British Pound",
]

export const WEEK_STARTS = ["Monday", "Sunday"]

export const TIME_ZONES = [
  "(GMT-10:00) America/Adak",
  "(GMT-09:00) America/Anchorage",
  "(GMT-09:00) America/Juneau",
  "(GMT-09:00) America/Metlakatla",
  "(GMT-09:00) America/Nome",
  "(GMT-09:00) America/Sitka",
  "(GMT-09:00) America/Yakutat",
  "(GMT-08:00) America/Los_Angeles",
  "(GMT-08:00) America/Metlakatla",
  "(GMT-08:00) America/Santa_Isabel",
  "(GMT-07:00) America/Boise",
  "(GMT-07:00) America/Cambridge_Bay",
  "(GMT-07:00) America/Chihuahua",
  "(GMT-07:00) America/Creston",
  "(GMT-07:00) America/Dawson_Creek",
  "(GMT-07:00) America/Denver",
  "(GMT-07:00) America/Edmonton",
  "(GMT-07:00) America/Hermosillo",
  "(GMT-07:00) America/Inuvik",
  "(GMT-07:00) America/Mazatlan",
  "(GMT-07:00) America/Ojinaga",
  "(GMT-07:00) America/Phoenix",
  "(GMT-07:00) America/Shiprock",
  "(GMT-07:00) America/Yellowknife",
  "(GMT-06:00) America/Chicago",
  "(GMT-06:00) America/Indiana/Knox",
  "(GMT-06:00) America/Indiana/Tell_City",
  "(GMT-06:00) America/Matamoros",
  "(GMT-06:00) America/Menominee",
  "(GMT-06:00) America/North_Dakota/Beulah",
  "(GMT-06:00) America/North_Dakota/Center",
  "(GMT-06:00) America/North_Dakota/New_Salem",
  "(GMT-06:00) America/Rainy_River",
  "(GMT-06:00) America/Rankin_Inlet",
  "(GMT-06:00) America/Resolute",
  "(GMT-06:00) America/Winnipeg",
  "(GMT-05:00) America/Detroit",
  "(GMT-05:00) America/Fort_Wayne",
  "(GMT-05:00) America/Grand_Turk",
  "(GMT-05:00) America/Indiana/Indianapolis",
  "(GMT-05:00) America/Indiana/Marengo",
  "(GMT-05:00) America/Indiana/Petersburg",
  "(GMT-05:00) America/Indiana/Vevay",
  "(GMT-05:00) America/Indiana/Vincennes",
  "(GMT-05:00) America/Indiana/Winamac",
  "(GMT-05:00) America/Iqaluit",
  "(GMT-05:00) America/Kentucky/Louisville",
  "(GMT-05:00) America/Kentucky/Monticello",
  "(GMT-05:00) America/Nassau",
  "(GMT-05:00) America/New_York",
  "(GMT-05:00) America/Nipigon",
  "(GMT-05:00) America/Pangnirtung",
  "(GMT-05:00) America/Port-au-Prince",
  "(GMT-05:00) America/Thunder_Bay",
  "(GMT-05:00) America/Toronto",
  "(GMT+02:00) Africa/Cairo",
  "(GMT+03:00) Africa/Cairo (Summer)",
]

export const ROLE_TYPES = [
  { k: "admin",   l: "Admin",     info: "Full access to all features and settings" },
  { k: "manager", l: "Manager",   info: "Can manage team members and projects" },
  { k: "member",  l: "Member",    info: "Standard access to track time and activity" },
  { k: "custom",  l: "Custom role", info: null },
] as const

export const ROLE_MATRIX = [
  { group: "ORGANIZATION", groupInfo: undefined, label: "Change org level permissions (view and edit permissions tab)", values: [false, null, null, null] },
  { group: "MEMBERS",      groupInfo: undefined, label: "Invite members or create member accounts",                    values: [true, null, null, null] },
  { group: "ACTIVITY",     groupInfo: "Activity tracking info", label: "View screenshots/activity for other members", values: [true, "default", true, null] },
] as const

export const CUSTOM_PERMISSIONS = [
  "Invite team members", "Create teams", "Create projects", "Pay invoices", 
  "Manage billing", "View insights", "Approve time off request", "Send payments/payroll"
] as const

export const TABS = [
  { k: "company" as const,     l: "Company Information" },
  { k: "security" as const,    l: "Security & Log In"   },
  { k: "projects" as const,    l: "Projects & To-Dos"   },
  { k: "permissions" as const, l: "Permissions"          },
]

export type OrganizationTabKey = "company" | "security" | "projects" | "permissions"
