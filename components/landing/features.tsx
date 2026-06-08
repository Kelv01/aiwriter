"use client"

import * as React from "react"
import { ShieldAlert, Sliders, Zap, Search, RefreshCcw, AlignLeft } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription } from "../ui/card"
import gsap from "gsap"

const FEATURES = [
  {
    icon: ShieldAlert,
    title: "100% Human-Like Writing",
    description: "Write content that flows naturally, optimizing sentence structures and vocabulary for maximum clarity and reading engagement."
  },
  {
    icon: Sliders,
    title: "Multiple Writing Tones",
    description: "Tailor your outputs instantly. Switch between Professional, Casual, Academic, and Conversational tones to fit your audience."
  },
  {
    icon: Zap,
    title: "Instant Fast Processing",
    description: "Get your humanized results in seconds. Our optimized engines rewrite thousands of words instantly without quality loss."
  },
  {
    icon: Search,
    title: "SEO Friendly Outputs",
    description: "Avoid keyword stuffing or repetitive phrases. Qolhuman maintains semantic SEO value, helping you rank naturally on search engines."
  },
  {
    icon: RefreshCcw,
    title: "Complete Content Rewriting",
    description: "Go beyond simple word replacements. Our model restructures sentences and paragraphs to improve engagement and flow."
  },
  {
    icon: AlignLeft,
    title: "Readability Improvements",
    description: "Instantly lower your text's difficulty grade. Transform complex corporate jargon into clear, readable prose."
  }
]

export function Features() {
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".feature-card",
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power2.out" }
      )
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <section id="features" ref={containerRef} className="py-20 lg:py-28 relative scroll-mt-16">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col space-y-4">
          <h2 className="text-base font-semibold text-primary dark:text-danube-300 uppercase tracking-widest">Core Capabilities</h2>
          <p className="text-3xl font-bold tracking-tight sm:text-4xl text-danube-950 dark:text-danube-50">
            Write naturally. Sound authentic. Connect with readers.
          </p>
          <p className="text-md text-muted-foreground">
            A comprehensive suite of intelligence tools engineered to elevate robotic AI writing into high-impact, humanized content.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon
            return (
              <Card key={idx} hoverable className="feature-card border-border/60 bg-card/40">
                <CardHeader className="space-y-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl font-bold">{feat.title}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed">{feat.description}</CardDescription>
                </CardHeader>
              </Card>
            )
          })}
        </div>

      </div>
    </section>
  )
}
