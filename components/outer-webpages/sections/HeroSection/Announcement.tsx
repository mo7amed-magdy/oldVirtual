"use client"

export default function Announcement() {
  return (
    <div className="flex items-center justify-center gap-4 mb-10">
      <div className="flex items-center space-x-2.5 border border-white/20 rounded-full bg-white/5 p-1 text-sm text-white w-fit">
        <div className="bg-white/10 border border-white/20 rounded-2xl px-3 py-1">
          <p>New</p>
        </div>
        <p className="pr-3">AI-powered analytics is now available</p>
        <button className="group relative inline-flex items-center justify-center pr-3 text-white transition-all duration-300 cursor-pointer hover:pr-4">
          <span className="flex items-center justify-center w-5 h-5 rounded-full transition-all duration-300">
            <svg className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </span>
          <span className="relative ml-1 group-hover:ml-2 transition-all duration-300">Learn More</span>
        </button>
      </div>
    </div>
  )
}
