"use client"

import * as React from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

import { Hero } from "../../components/landing/hero"
import { Trust } from "../../components/landing/trust"
import { Features } from "../../components/landing/features"
import { HowItWorks } from "../../components/landing/how-it-works"
import { Comparison } from "../../components/landing/comparison"
import { Testimonials } from "../../components/landing/testimonials"
import { Pricing } from "../../components/landing/pricing"
import { FAQ } from "../../components/landing/faq"

export default function Home() {
  React.useEffect(() => {
    // Register GSAP ScrollTrigger plugin on client
    gsap.registerPlugin(ScrollTrigger)

    // Set up GSAP context for safe React scoped cleanup
    const ctx = gsap.context(() => {
      // 1. Hero Entrance Animation
      gsap.from(".gsap-hero", {
        opacity: 0,
        y: 40,
        duration: 1.2,
        ease: "power3.out"
      })

      // 2. On Scroll Animations for Landing Sections
      const sections = gsap.utils.toArray<HTMLElement>(".gsap-section")
      sections.forEach((section) => {
        gsap.from(section, {
          opacity: 0,
          y: 60,
          duration: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 85%", // Trigger when section top enters 85% of viewport
            toggleActions: "play none none none"
          }
        })
      })
    })

    return () => ctx.revert() // Cleanup GSAP triggers and styles on unmount
  }, [])

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow overflow-hidden">
        <div className="gsap-hero">
          <Hero />
        </div>
        <div className="gsap-section">
          <Trust />
        </div>
        <div className="gsap-section">
          <Features />
        </div>
        <div className="gsap-section">
          <HowItWorks />
        </div>
        <div className="gsap-section">
          <Comparison />
        </div>
        <div className="gsap-section">
          <Testimonials />
        </div>
        <div className="gsap-section">
          <Pricing />
        </div>
        <div className="gsap-section">
          <FAQ />
        </div>
      </main>
    </div>
  )
}
