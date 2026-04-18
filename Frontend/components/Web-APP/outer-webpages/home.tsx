"use client"

import { useState } from "react"
import NavigationBar from "./layout/NavigationBar"
import Footer from "./layout/Footer"
import HeroSection from "./sections/HeroSection/index"
import StatsSection from "./sections/StatsSection/index"
import CtaDemoSection from "./sections/CtaDemoSection/index"
import FeaturesSection from "./sections/FeaturesSection/index"
import TestimonialsSection from "./sections/TestimonialsSection/index"
import TrustSection from "./sections/TrustSection/index"
import IndustriesSection from "./sections/IndustriesSection/index"
import FinalCtaSection from "./sections/FinalCtaSection/index"

export default function HomePage() {
  const [activeFeature, setActiveFeature] = useState(0)

  return (
    <div className="min-h-screen bg-white font-sans" style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>
      <NavigationBar />

      <HeroSection />

      <StatsSection />

      <CtaDemoSection />

      <FeaturesSection activeFeature={activeFeature} setActiveFeature={setActiveFeature} />

      <TestimonialsSection />

      <TrustSection />

      <IndustriesSection />

      <FinalCtaSection />

      <Footer />
    </div>
  )
}
