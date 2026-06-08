"use client"

import * as React from "react"
import { AlertCircle, CheckCircle, ArrowRight, UserMinus, UserCheck, Eye, EyeOff } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card"
import gsap from "gsap"

export function Comparison() {
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".comp-card",
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 0.8, stagger: 0.2, ease: "power2.out" }
      )
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <section id="comparison" ref={containerRef} className="py-20 lg:py-28 relative overflow-hidden bg-card/5">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col space-y-4">
          <h2 className="text-base font-semibold text-primary dark:text-danube-300 uppercase tracking-widest">Side-By-Side</h2>
          <p className="text-3xl font-bold tracking-tight sm:text-4xl text-danube-950 dark:text-danube-50">
            Why traditional AI text falls short
          </p>
          <p className="text-md text-muted-foreground">
            See the difference between generic, automated outputs and humanized, reader-focused copy.
          </p>
        </div>

        {/* Comparison Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch max-w-5xl mx-auto">
          
          {/* Card 1: Traditional AI */}
          <Card className="comp-card border-destructive/20 bg-destructive/5 flex flex-col justify-between">
            <div>
              <CardHeader className="border-b border-border/40 pb-4">
                <div className="flex items-center space-x-2 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  <span className="text-sm font-bold uppercase tracking-wider">Traditional AI Content</span>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                {/* Sample Text */}
                <div className="rounded-lg bg-black/20 p-4 border border-border/20">
                  <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Sample Output</p>
                  <p className="text-sm italic text-muted-foreground/80 leading-relaxed">
                    \"This advanced methodology utilizes complex algorithms to optimize corporate systems, thereby facilitating the rapid execution of tasks and yielding substantial productivity outcomes.\"
                  </p>
                </div>

                {/* Bullets */}
                <ul className="space-y-3">
                  <li className="flex items-start text-sm text-muted-foreground">
                    <UserMinus className="mr-3 h-5 w-5 text-destructive shrink-0" />
                    <span><strong>Robotic Flow:</strong> Overuses transition words (thereby, thus, hence) and passive voice.</span>
                  </li>
                  <li className="flex items-start text-sm text-muted-foreground">
                    <EyeOff className="mr-3 h-5 w-5 text-destructive shrink-0" />
                    <span><strong>Detector Risk:</strong> Easily flagged by Turnitin, Copyleaks, and GPTZero (0% human score).</span>
                  </li>
                  <li className="flex items-start text-sm text-muted-foreground">
                    <ArrowRight className="mr-3 h-5 w-5 text-destructive shrink-0" />
                    <span><strong>Low Engagement:</strong> Jargon-heavy sentences lead to high bounce rates and poor reader retention.</span>
                  </li>
                </ul>
              </CardContent>
            </div>
            <div className="p-6 border-t border-border/20 bg-black/10">
              <div className="flex justify-between text-xs font-semibold text-destructive uppercase">
                <span>AI Score: 100% (Flagged)</span>
                <span>Readability Grade: College</span>
              </div>
            </div>
          </Card>

          {/* Card 2: Qolhuman */}
          <Card className="comp-card border-green-500/20 bg-green-500/5 flex flex-col justify-between">
            <div>
              <CardHeader className="border-b border-border/40 pb-4">
                <div className="flex items-center space-x-2 text-green-500">
                  <CheckCircle className="h-5 w-5" />
                  <span className="text-sm font-bold uppercase tracking-wider">Qolhuman Content</span>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                {/* Sample Text */}
                <div className="rounded-lg bg-black/20 p-4 border border-border/20">
                  <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Qolhuman Output</p>
                  <p className="text-sm italic text-danube-950 dark:text-danube-50 leading-relaxed">
                    "We built this system using smart algorithms to automate complex work. It helps your team execute tasks faster and work much more efficiently."
                  </p>
                </div>

                {/* Bullets */}
                <ul className="space-y-3">
                  <li className="flex items-start text-sm text-muted-foreground">
                    <UserCheck className="mr-3 h-5 w-5 text-green-500 shrink-0" />
                    <span><strong>Natural Tone:</strong> Direct phrasing, active voice, and varied sentence structures.</span>
                  </li>
                  <li className="flex items-start text-sm text-muted-foreground">
                    <Eye className="mr-3 h-5 w-5 text-green-500 shrink-0" />
                    <span><strong>Highly Authentic:</strong> Confidently matches professional writing benchmarks (98%+ Human-grade score).</span>
                  </li>
                  <li className="flex items-start text-sm text-muted-foreground">
                    <ArrowRight className="mr-3 h-5 w-5 text-green-500 shrink-0" />
                    <span><strong>High Engagement:</strong> Clear, punchy language that keeps readers scrolled down and converting.</span>
                  </li>
                </ul>
              </CardContent>
            </div>
            <div className="p-6 border-t border-border/20 bg-black/10">
              <div className="flex justify-between text-xs font-semibold text-green-500 uppercase">
                <span>Human Score: 99.1% (Safe)</span>
                <span>Readability Grade: 8th Grade</span>
              </div>
            </div>
          </Card>

        </div>

      </div>
    </section>
  )
}
