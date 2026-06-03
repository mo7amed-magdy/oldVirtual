export function getAuthStyles(isDark: boolean) {
  return {
    shell: isDark ? "bg-[#151b2d]" : "bg-[#f0f4f8]",
    header: isDark ? "border-b border-white/10 bg-[#151b2d]" : "border-b border-slate-200/70 bg-[#f0f4f8]",
    brandTitle: isDark ? "text-[#dce1fb]" : "text-[#171c1f]",
    brandLink: isDark ? "text-[#bccbb9] hover:text-[#dce1fb]" : "text-[#171c1f]/65 hover:text-[#171c1f]",
    globeBtn: isDark ? "text-[#bccbb9] hover:bg-[#191f31]/60 hover:text-[#4be277]" : "text-slate-600 hover:bg-[#e4e9ed] hover:text-[#6b38d4]",
    wipPopover: isDark
      ? "border border-white/10 bg-[#191f31] text-[#dce1fb] shadow-lg"
      : "border border-slate-200 bg-white text-slate-600 shadow-md",
    tryDemo: isDark
      ? "bg-[#4be277] text-[#0c1324] shadow-[0_2px_12px_rgba(75,226,119,0.2)] hover:bg-[#3dd66a]"
      : "bg-[#6b38d4] text-white shadow-sm hover:bg-[#5a2db8]",
    decoHollow: isDark ? "border-[#3d4a3d]/50 bg-[#151b2d]" : "border-slate-300 bg-[#f0f4f8]",
    decoAccent: isDark ? "bg-[#4be277]/35" : "bg-[#6b38d4]/20",
    card: isDark
      ? "bg-[#101417] shadow-[0_8px_40px_0_rgba(75,226,119,0.04)]"
      : "bg-white shadow-lg",
    heading: isDark ? "text-[#dce1fb]" : "text-[#171c1f]",
    body: isDark ? "text-[#bccbb9]" : "text-[#171c1f]/70",
    bodyMuted: isDark ? "text-[#bccbb9]/90" : "text-slate-600",
    bodySub: isDark ? "text-[#bccbb9]/75" : "text-slate-500",
    bodyStrong: isDark ? "text-[#dce1fb]" : "text-[#171c1f]",
    input: isDark
      ? "border border-white/10 bg-[#1a2235] text-[#dce1fb] placeholder:text-[#bccbb9]/45 focus:border-[#4be277]/50"
      : "border border-slate-200 bg-white text-[#171c1f] placeholder:text-slate-400 focus:border-[#6b38d4]/50",
    btnPrimary: isDark
      ? "bg-[#4be277] font-bold text-[#0c1324] transition-colors hover:bg-[#3dd66a] disabled:cursor-not-allowed disabled:opacity-70"
      : "bg-[#6b38d4] font-bold text-white transition-colors hover:bg-[#5a2db8] disabled:cursor-not-allowed disabled:opacity-70",
    btnOutline: isDark
      ? "border border-white/10 bg-[#191f31] font-bold text-[#dce1fb] transition-colors hover:bg-[#2e3447]"
      : "border border-slate-200 bg-slate-50 font-bold text-[#171c1f] transition-colors hover:bg-slate-100",
    link: isDark ? "font-semibold text-[#bccbb9] hover:text-[#dce1fb]" : "font-semibold text-[#171c1f]/80 hover:text-[#171c1f]",
    linkBold: isDark ? "font-bold text-[#dce1fb] hover:text-white" : "font-bold text-[#171c1f] hover:text-[#6b38d4]",
    dividerBar: isDark ? "bg-[#3d4a3d]/50" : "bg-slate-200",
    dividerLabel: isDark ? "text-[#bccbb9]" : "text-slate-500",
    social: isDark
      ? "border border-white/10 bg-[#191f31] text-[#dce1fb] hover:bg-[#2e3447]"
      : "border border-slate-200 bg-white text-[#171c1f] hover:bg-slate-50",
    panel: isDark
      ? "border border-white/10 bg-[#191f31] text-[#dce1fb] hover:bg-[#2e3447]"
      : "border border-slate-200 bg-slate-50 text-[#171c1f] hover:bg-slate-100/90",
    panelSub: isDark ? "text-[#bccbb9]" : "text-slate-500",
    hint: isDark ? "text-[#bccbb9]/80" : "text-slate-500",
    eyeBtn: isDark ? "text-[#bccbb9]" : "text-slate-500",
    meter: isDark ? "border-[#3d4a3d]/60 bg-[#191f31]" : "border-slate-300 bg-white",
    footer: isDark ? "text-[#bccbb9]" : "text-slate-600",
    footerBtn: isDark ? "text-[#bccbb9] hover:text-[#dce1fb]" : "text-slate-500 hover:text-[#171c1f]",
    dot: isDark ? "text-[#3d4a3d]" : "text-slate-300",
    iconMuted: isDark ? "text-[#bccbb9]" : "text-slate-500",
  }
}

export type AuthStyles = ReturnType<typeof getAuthStyles>
