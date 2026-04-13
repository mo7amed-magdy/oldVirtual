"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

const NAV_ITEMS = ["Product", "Solutions", "Resources"]

function ChevronDown({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none">
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function PillBtn({ children, variant = "primary", className = "", onClick }: {
  children: React.ReactNode
  variant?: "primary" | "outline" | "ghost"
  className?: string
  onClick?: () => void
}) {
  const base = "inline-flex items-center gap-2 rounded-full font-semibold text-sm px-5 py-2.5 transition-all duration-200 cursor-pointer"
  const vars = {
    primary: "bg-[#7c3aed] hover:bg-[#6d28d9] text-white shadow-lg shadow-purple-500/25",
    outline: "border-2 border-[#1e293b] text-[#1e293b] hover:bg-[#1e293b] hover:text-white",
    ghost:   "text-[#4b5563] hover:text-[#1e293b]",
  }
  return <button className={`${base} ${vars[variant]} ${className}`} onClick={onClick}>{children}</button>
}

export default function NavigationBar() {
  const router = useRouter()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const isTransparent = !scrolled
  const btnBg = isTransparent ? "bg-white text-black hover:bg-white/90" : "bg-[#1e293b] text-white hover:bg-[#0f172a]"

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isTransparent ? "bg-transparent" : "bg-white/90 backdrop-blur-md"}`}>
      {/* Gooey SVG filter */}
      <svg className="absolute w-0 h-0 pointer-events-none">
        <defs>
          <filter id="gooey-filter" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9" result="gooey" />
            <feComposite in="SourceGraphic" in2="gooey" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div className="max-w-full px-16 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden">
            {isTransparent ? (
              <img src="/stopwatch-green.png" alt="Virtual Tracker" className="w-8 h-8" />
            ) : (
              <img src="/stopwatch-black.png" alt="Virtual Tracker" className="w-8 h-8" />
            )}
          </div>
          <span className={`font-bold text-lg tracking-tight ${isTransparent ? "text-white" : "text-[#0f172a]"}`}>Virtual Tracker</span>
        </div>

        {/* Nav items */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(item => (
            <button key={item} className={`flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${isTransparent ? "text-white/80 hover:text-white hover:bg-white/10" : "text-[#374151] hover:text-[#0f172a] hover:bg-slate-50"}`}>
              {item} <ChevronDown className={`w-3.5 h-3.5 ${isTransparent ? "text-white/60" : "text-slate-400"}`} />
            </button>
          ))}
          <div className={`w-px h-5 mx-2 ${isTransparent ? "bg-white/20" : "bg-slate-200"}`} />
          <button className={`px-3 py-2 text-sm font-medium transition-colors ${isTransparent ? "text-white/80 hover:text-white" : "text-[#374151] hover:text-[#0f172a]"}`}>Pricing</button>
          <button className={`px-3 py-2 text-sm font-medium transition-colors ${isTransparent ? "text-white/80 hover:text-white" : "text-[#374151] hover:text-[#0f172a]"}`}>Demo</button>
        </div>

        {/* CTA buttons - Try it free and Sign in together */}
        <div className="hidden md:flex items-center gap-16">
          <PillBtn variant="primary">Try it free</PillBtn>

          {/* Gooey Sign in button */}
          <div
            className="relative flex items-center group cursor-pointer"
            style={{ filter: "url(#gooey-filter)" }}
            onClick={() => router.push("/auth")}
          >
            {/* Arrow pill â hidden behind, slides out on hover */}
            <button className={`absolute right-0 px-3 rounded-full font-semibold text-sm transition-all duration-300 cursor-pointer h-10 flex items-center justify-center -translate-x-12 group-hover:-translate-x-[6.5rem] z-0 ${btnBg}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7M17 7V17" />
              </svg>
            </button>
            {/* Main label pill */}
            <button className={`px-8 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 cursor-pointer h-10 flex items-center z-10 ${btnBg}`}>
              Sign in
            </button>
          </div>
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden p-2">
          <div className={`w-5 h-0.5 mb-1 ${isTransparent ? "bg-white" : "bg-slate-700"}`} />
          <div className={`w-5 h-0.5 mb-1 ${isTransparent ? "bg-white" : "bg-slate-700"}`} />
          <div className={`w-5 h-0.5 ${isTransparent ? "bg-white" : "bg-slate-700"}`} />
        </button>
      </div>
    </nav>
  )
}