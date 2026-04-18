"use client"

import { useState } from "react"

const HERO_SLIDES: Record<number, { src: string; alt: string }[]> = {
  0: [
    { src: "/images/hero/time-tracking-1.png", alt: "Employee time tracking view" },
    { src: "/images/hero/time-tracking-2.png", alt: "Time tracking mobile" },
    { src: "/images/hero/time-tracking-3.png", alt: "Time tracking desktop" },
  ],
  1: [
    { src: "/images/hero/productivity-1.png", alt: "Productivity leaderboard" },
    { src: "/images/hero/productivity-2.png", alt: "Idle time alert" },
  ],
  2: [
    { src: "/images/hero/projects-1.png", alt: "Project list" },
    { src: "/images/hero/projects-2.png", alt: "Project tracking mobile" },
  ],
  3: [{ src: "/images/hero/analytics-1.png", alt: "Workforce analytics" }],
  4: [{ src: "/images/hero/payments-1.png", alt: "Global payments" }],
}

interface HeroSlidesProps {
  activeTab: number
}

export default function HeroSlides({ activeTab }: HeroSlidesProps) {
  const [slideIdx, setSlideIdx] = useState(0)
  const slides = HERO_SLIDES[activeTab] ?? []
  const total = slides.length

  return (
    <div className="relative mx-auto max-w-4xl select-none">
      {total > 1 && (
        <button
          onClick={() => setSlideIdx(i => (i - 1 + total) % total)}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-5 z-10 w-10 h-10 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors"
        >
          <svg viewBox="0 0 16 16" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 3L5 8l5 5" />
          </svg>
        </button>
      )}
      <div className="overflow-hidden rounded-2xl rounded-b-none border border-white/10 shadow-2xl shadow-black/50" style={{ minHeight: 340 }}>
        {slides.length > 0 ? (
          <img
            key={`${activeTab}-${slideIdx}`}
            src={slides[slideIdx].src}
            alt={slides[slideIdx].alt}
            className="w-full h-full object-cover object-top block"
            style={{ maxHeight: 480 }}
          />
        ) : (
          <div className="w-full flex items-center justify-center bg-white/5 text-white/20 text-sm" style={{ height: 380 }}>
            No image â added paths to HERO_SLIDES[{activeTab}]
          </div>
        )}
      </div>
      {total > 1 && (
        <button
          onClick={() => setSlideIdx(i => (i + 1) % total)}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-5 z-10 w-10 h-10 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors"
        >
          <svg viewBox="0 0 16 16" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 3l5 5-5 5" />
          </svg>
        </button>
      )}
      {total > 1 && (
        <div className="flex justify-center gap-1.5 mt-3 pb-4">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlideIdx(i)}
              className={`rounded-full transition-all duration-200 ${i === slideIdx ? "w-5 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/30"}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
