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
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const isTransparent = !scrolled

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isTransparent ? "bg-transparent" : "bg-white/90 backdrop-blur-md"}`}>
      <div className="max-w-7xl mx-auto px-6 md:px-12 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#2563eb] flex items-center justify-center">
            <svg viewBox="0 0 20 20" className="w-5 h-5 text-white" fill="currentColor">
              <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 3a1 1 0 011 1v4l2.5 2.5a1 1 0 11-1.4 1.4l-3-3A1 1 0 019 10V6a1 1 0 011-1z" />
            </svg>
          </div>
          <span className={`font-bold text-lg tracking-tight ${isTransparent ? "text-white" : "text-[#0f172a]"}`}>Hubstaff</span>
        </div>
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
        <div className="hidden md:flex items-center gap-2">
          <PillBtn variant="primary">Try it free</PillBtn>
          <PillBtn variant={isTransparent ? "ghost" : "outline"} className={isTransparent ? "text-white border-white hover:bg-white hover:text-[#1e293b]" : ""} onClick={() => router.push('/auth')}>
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="8" cy="5" r="3" /><path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" strokeLinecap="round" />
            </svg>
            Sign in
          </PillBtn>
        </div>
        <button className="md:hidden p-2">
          <div className={`w-5 h-0.5 mb-1 ${isTransparent ? "bg-white" : "bg-slate-700"}`} />
          <div className={`w-5 h-0.5 mb-1 ${isTransparent ? "bg-white" : "bg-slate-700"}`} />
          <div className={`w-5 h-0.5 ${isTransparent ? "bg-white" : "bg-slate-700"}`} />
        </button>
      </div>
    </nav>
  )
}
