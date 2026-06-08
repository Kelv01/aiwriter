"use client"

import * as React from "react"
import gsap from "gsap"

export function Trust() {
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const ctx = gsap.context(() => {
      const stats = [
        { id: "articles", target: 10000, suffix: "+" },
        { id: "writers", target: 5000, suffix: "+" },
        { id: "uptime", target: 99.9, suffix: "%", isFloat: true },
        { id: "agencies", target: 150, suffix: "+" }
      ]

      stats.forEach(stat => {
        const obj = { val: 0 }
        gsap.to(obj, {
          val: stat.target,
          duration: 2,
          ease: "power3.out",
          delay: 0.3,
          onUpdate: () => {
            const el = document.getElementById(`counter-${stat.id}`)
            if (el) {
              if (stat.isFloat) {
                el.innerText = obj.val.toFixed(1) + stat.suffix
              } else {
                el.innerText = Math.floor(obj.val).toLocaleString() + stat.suffix
              }
            }
          }
        })
      })

      // Fade in trust section elements
      gsap.fromTo(
        ".trust-fade",
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power2.out", delay: 0.2 }
      )
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={containerRef} className="border-y border-border/40 bg-card/20 py-12 backdrop-blur-sm">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          
          <div className="trust-fade flex flex-col space-y-1">
            <span 
              id="counter-articles" 
              className="text-3xl font-extrabold tracking-tight md:text-4xl text-primary dark:text-danube-300"
            >
              0+
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Articles Improved
            </span>
          </div>

          <div className="trust-fade flex flex-col space-y-1">
            <span 
              id="counter-writers" 
              className="text-3xl font-extrabold tracking-tight md:text-4xl text-primary dark:text-danube-300"
            >
              0+
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Active Writers
            </span>
          </div>

          <div className="trust-fade flex flex-col space-y-1">
            <span 
              id="counter-uptime" 
              className="text-3xl font-extrabold tracking-tight md:text-4xl text-primary dark:text-danube-300"
            >
              0%
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Uptime SLA
            </span>
          </div>

          <div className="trust-fade flex flex-col space-y-1">
            <span 
              id="counter-agencies" 
              className="text-3xl font-extrabold tracking-tight md:text-4xl text-primary dark:text-danube-300"
            >
              0+
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Partner Agencies
            </span>
          </div>

        </div>
      </div>
    </section>
  )
}
