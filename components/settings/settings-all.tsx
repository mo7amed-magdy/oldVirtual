"use client"

const cards = [
  {
    icon: "corporate_fare",
    title: "Organization Settings",
    description: "General details, company branding, work week cycles, and global security policies.",
    link: "Manage settings",
  },
  {
    icon: "group",
    title: "Members",
    description: "Invite new members to your organization, manage roles, and view invitation status.",
    link: "Manage members",
  },
  {
    icon: "groups",
    title: "Teams",
    description: "Create and manage departmental teams, assign members, and set team-wide defaults.",
    link: "Manage teams",
  },
  {
    icon: "assignment",
    title: "Projects",
    description: "Configure global project settings, budgeting defaults, and tracking requirements.",
    link: "Manage projects",
  },
  {
    icon: "calendar_today",
    title: "Schedules",
    description: "Shift management, corporate holidays, time-off policies, and attendance tracking.",
    link: "Manage schedules",
  },
  {
    icon: "payments",
    title: "Billing",
    description: "Review subscription plans, update payment methods, and download past invoices.",
    link: "Manage billing",
  },
  {
    icon: "hub",
    title: "Integrations",
    description: "Connect with third-party tools like Slack, Jira, Trello, and GitHub.",
    link: "Manage integrations",
  },
  {
    icon: "receipt_long",
    title: "Invoicing",
    description: "Auto-invoicing rules, tax rate configurations, net terms, and client portal settings.",
    link: "Manage invoicing",
  },
]

export function SettingsAllPage() {
  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-on-surface mb-2">Settings</h1>
        <p className="text-on-surface-variant text-lg">Manage your workspace and account preferences.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map(({ icon, title, description, link }) => (
          <div
            key={title}
            className="group bg-surface-container-lowest rounded-xl p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ring-1 ring-black/[0.03]"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 bg-surface-container-low rounded-xl flex items-center justify-center text-primary transition-colors group-hover:bg-primary/10">
                <span className="material-symbols-outlined text-2xl">{icon}</span>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant/30 group-hover:text-primary transition-colors">
                chevron_right
              </span>
            </div>
            <h3 className="text-lg font-bold text-on-surface mb-2">{title}</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed mb-6">{description}</p>
            <a className="text-sm font-semibold text-primary group-hover:underline underline-offset-4 decoration-2" href="#">
              {link}
            </a>
          </div>
        ))}

        <div className="group bg-primary text-on-primary rounded-xl p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between overflow-hidden relative">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-2xl text-white"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  security
                </span>
              </div>
              <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-bold tracking-widest uppercase">
                Security Audit
              </span>
            </div>
            <h3 className="text-lg font-bold mb-2">Enterprise Security</h3>
            <p className="text-sm text-white/80 leading-relaxed mb-4">
              View detailed access logs and manage 2FA requirements across your organization.
            </p>
          </div>
          <button className="relative z-10 w-full py-2 bg-white text-primary rounded-lg font-bold text-sm hover:bg-surface-container-lowest transition-colors">
            Launch Security Center
          </button>
          <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        </div>
      </div>

      <section className="mt-12 p-8 bg-surface-container rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h4 className="text-on-surface font-bold text-lg">System Health</h4>
          <p className="text-on-surface-variant text-sm">
            All integration services are operational. Last sync: 2 mins ago.
          </p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-surface-container-low rounded-xl ring-1 ring-black/[0.03]">
            <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(0,110,47,0.5)]" />
            <span className="text-xs font-bold text-on-surface">Cloud Status</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-surface-container-low rounded-xl ring-1 ring-black/[0.03]">
            <span className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_rgba(66,54,230,0.5)]" />
            <span className="text-xs font-bold text-on-surface">v2.4.0 (Stable)</span>
          </div>
        </div>
      </section>
    </div>
  )
}
