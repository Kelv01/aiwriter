"use client"

import * as React from "react"
import { ClipboardCopy, Sliders, Sparkles, Download } from "lucide-react"
import gsap from "gsap"

const STEPS = [
  {
    step: "01",
    icon: ClipboardCopy,
    title: "Paste AI Text",
    description: "Paste your raw AI-generated text from ChatGPT, Gemini, or Claude directly into the Qolhuman sandbox."
  },
  {
    step: "02",
    icon: Sliders,
    title: "Select Tone & Depth",
    description: "Choose from multiple voice profiles (Professional, Conversational, etc.) and fine-tune the humanization intensity."
  },
  {
    step: "03",
    icon: Sparkles,
    title: "Convert in One Click",
    description: "Our proprietary semantic models restructurize sentences, correct awkward patterns, and generate natural variations."
  },
  {
    step: "04",
    icon: Download,
    title: "Export & Publish",
    description: "Instantly copy the humanized text, download as a file, or export directly to your favorite blogging platform."
  }
]

export function HowItWorks() {
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".step-item",
        { opacity: 0, y: 25 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: "power2.out" }
      )
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <section id="how-it-works" ref={containerRef} className="py-20 lg:py-28 bg-card/10 scroll-mt-16">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 flex flex-col space-y-4">
          <h2 className="text-base font-semibold text-primary dark:text-danube-300 uppercase tracking-widest">Simple Workflow</h2>
          <p className="text-3xl font-bold tracking-tight sm:text-4xl text-danube-950 dark:text-danube-50">
            Four simple steps to authentic content
          </p>
          <p className="text-md text-muted-foreground">
            Transform raw, robotic drafts into publication-ready copy in under a minute.
          </p>
        </div>

        {/* Timeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {/* Connector Line for Desktop */}
          <div className="hidden lg:block absolute top-1/2 left-4 right-4 h-0.5 bg-border/40 -translate-y-[80px]" />
          
          {STEPS.map((item, idx) => {
            const Icon = item.icon
            return (
              <div key={idx} className="step-item flex flex-col items-center text-center space-y-4 relative z-10">
                {/* Step Circle with Icon */}
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-card border border-border shadow-md text-primary transition-all hover:scale-105">
                  <Icon className="h-6 w-6" />
                  <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-sm">
                    {item.step}
                  </span>
                </div>

                {/* Content */}
                <div className="space-y-2 max-w-xs pt-2">
                  <h3 className="text-lg font-bold text-danube-950 dark:text-danube-50">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
