"use client"

const FOOTER_COLS = [
  {
    title: "Product & platform",
    links: ["Time tracking software", "Productivity monitoring", "Workforce analytics", "Global payments", "See all features", "Solutions by industry", "See all integrations", "How Virtual Tracker works", "What Virtual Tracker tracks"],
  },
  {
    title: "Company",
    links: ["About us", "Guiding principles", "Reviews", "Press", "Partners", "Status", "Product roadmap", "Careers"],
    badges: [{ label: "Hiring", index: 7 }],
  },
  {
    title: "Get Virtual Tracker",
    links: ["Download Virtual Tracker", "Mac time tracker", "Linux time tracker", "Windows time tracker", "Chrome time tracking", "Android time tracker", "iOS time tracker", "Firefox time tracking"],
  },
  {
    title: "Connect with us",
    links: ["Help center", "Sign in", "Pricing", "See a demo", "Contact Us"],
    badges: [{ label: "Free trial", index: 2 }],
  },
]

const FOOTER_BOTTOM_COLS = [
  {
    title: "Compare Virtual Tracker with",
    links: ["Toggl", "Clockify", "Insightful", "Apploye", "ActivTrak", "Time Doctor", "Desktime", "See all comparisons"],
  },
  {
    title: "Resources",
    links: ["Resource hub", "Time tracking resources", "Virtual Tracker ROI calculator", "Virtual Tracker buy-in guide", "FAQ", "Customer stories", "Blog"],
  },
]

const SOCIAL_ICONS: Record<string, string> = {
  Facebook:  "M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z",
  Instagram: "M16 2H8a6 6 0 00-6 6v8a6 6 0 006 6h8a6 6 0 006-6V8a6 6 0 00-6-6zm-4 13a5 5 0 110-10 5 5 0 010 10zm5.5-9a1.5 1.5 0 110-3 1.5 1.5 0 010 3z",
  LinkedIn:  "M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z M4 6a2 2 0 110-4 2 2 0 010 4z",
  YouTube:   "M22.54 6.42a2.78 2.78 0 00-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 00-1.95 1.96A29 29 0 001 12a29 29 0 00.46 5.58A2.78 2.78 0 003.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 001.95-1.95A29 29 0 0023 12a29 29 0 00-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z",
}

export default function Footer() {
  return (
    <footer className="py-12 px-6 md:px-12" style={{ background: "#151d2e" }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10">
          {FOOTER_COLS.map((col, colIdx) => (
            <div key={col.title}>
              <div className="text-xs font-bold text-white mb-4">{col.title}</div>
              <ul className="space-y-2.5">
                {col.links.map((link, linkIdx) => {
                  const badge = col.badges?.find(b => b.index === linkIdx)
                  return (
                    <li key={link} className="flex items-center gap-2">
                      <a href="#" className="text-slate-400 hover:text-slate-200 text-sm transition-colors">{link}</a>
                      {badge && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded text-white" style={{ background: badge.label === "Hiring" ? "#16a34a" : "#7c3aed" }}>
                          {badge.label}
                        </span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}

          <div className="col-span-2 md:col-span-1">
            <div className="text-xl font-extrabold text-white mb-4 leading-tight">Ready to get started?</div>
            <input
              type="email"
              placeholder="Enter your work email"
              className="w-full px-4 py-3 rounded-xl text-sm text-slate-700 bg-white outline-none mb-3 placeholder-slate-400"
            />
            <button className="w-full py-3 rounded-xl font-bold text-sm text-white transition-opacity hover:opacity-90" style={{ background: "linear-gradient(135deg, #7c3aed, #a855f7)" }}>
              Create account
            </button>

            <div className="mt-6">
              <div className="text-xs font-bold text-white mb-3">Connect</div>
              <div className="flex items-center gap-3">
                {Object.entries(SOCIAL_ICONS).map(([name, path]) => (
                  <a key={name} href="#" aria-label={name} className="w-8 h-8 rounded-full border border-slate-600 flex items-center justify-center hover:border-slate-400 transition-colors">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 text-slate-400" fill={["Facebook", "Instagram", "YouTube"].includes(name) ? "currentColor" : "none"} stroke={["LinkedIn"].includes(name) ? "currentColor" : "none"} strokeWidth="1.5">
                      <path d={path} />
                    </svg>
                  </a>
                ))}
                <a href="#" aria-label="X" className="w-8 h-8 rounded-full border border-slate-600 flex items-center justify-center hover:border-slate-400 transition-colors">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-slate-400" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-4 flex-wrap">
              {[
                { label: "GDPR", icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" },
                { label: "SOC 2 TYPE II", icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" },
                { label: "HIPAA", icon: "M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" },
              ].map(b => (
                <div key={b.label} className="flex items-center gap-1.5">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                    <path d={b.icon} />
                  </svg>
                  <span className="text-[10px] font-bold text-slate-400 tracking-wide">{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-2 grid grid-cols-2 md:grid-cols-4 gap-8">
          {FOOTER_BOTTOM_COLS.map(col => (
            <div key={col.title}>
              <div className="text-xs font-bold text-white mb-4">{col.title}</div>
              <ul className="space-y-2.5">
                {col.links.map(link => (
                  <li key={link}>
                    <a href="#" className="text-slate-400 hover:text-slate-200 text-sm transition-colors">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  )
}
