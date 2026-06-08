"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight, Star } from "lucide-react"
import { Button } from "../ui/button"
import { Card, CardContent } from "../ui/card"
import gsap from "gsap"

const TESTIMONIALS = [
  {
    quote: "We've tried dozens of rewriters, but Qolhuman is in a class of its own. It consistently delivers content that feels like it was written by an elite copywriter rather than a bot.",
    name: "Sarah Jenkins",
    role: "SEO Director at GrowthFlow",
    initials: "SJ"
  },
  {
    quote: "As a solo blogger, my writing speed has doubled. Qolhuman humanizes writing effortlessly and saves me hours of manual polishing. Absolutely essential tool.",
    name: "David Chen",
    role: "Independent Tech Publisher",
    initials: "DC"
  },
  {
    quote: "Our content agency humanizes 150+ articles a week. Moving our workflow to Qolhuman has cut editing timelines by 60% while maintaining stellar editorial quality.",
    name: "Elena Rostova",
    role: "Founder, WordCraft Media",
    initials: "ER"
  }
]

export function Testimonials() {
  const [currentIndex, setCurrentIndex] = React.useState(0)
  const slideRef = React.useRef<HTMLDivElement>(null)

  const handleNext = () => {
    // GSAP Out animation
    gsap.to(slideRef.current, {
      opacity: 0,
      x: -20,
      duration: 0.2,
      onComplete: () => {
        setCurrentIndex((prev) => (prev + 1) % TESTIMONIALS.length)
        // GSAP In animation
        gsap.fromTo(
          slideRef.current,
          { opacity: 0, x: 20 },
          { opacity: 1, x: 0, duration: 0.3 }
        )
      }
    })
  }

  const handlePrev = () => {
    // GSAP Out animation
    gsap.to(slideRef.current, {
      opacity: 0,
      x: 20,
      duration: 0.2,
      onComplete: () => {
        setCurrentIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
        // GSAP In animation
        gsap.fromTo(
          slideRef.current,
          { opacity: 0, x: -20 },
          { opacity: 1, x: 0, duration: 0.3 }
        )
      }
    })
  }

  return (
    <section className="py-20 lg:py-28 bg-card/20 border-y border-border/40 overflow-hidden">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col space-y-4">
          <h2 className="text-base font-semibold text-primary dark:text-danube-300 uppercase tracking-widest">Success Stories</h2>
          <p className="text-3xl font-bold tracking-tight sm:text-4xl text-danube-950 dark:text-danube-50">
            Loved by writers, editors, and SEOs
          </p>
        </div>

        {/* Carousel View */}
        <div className="max-w-4xl mx-auto relative px-4 md:px-12">
          
          {/* Main Slider Card */}
          <div ref={slideRef} className="will-change-transform">
            <Card className="border-border/60 bg-card/40 p-8 md:p-12 shadow-lg relative">
              <CardContent className="flex flex-col space-y-6 items-center text-center p-0">
                {/* Stars */}
                <div className="flex space-x-1 text-yellow-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-current" />
                  ))}
                </div>
                
                {/* Quote */}
                <p className="text-lg md:text-xl font-medium leading-relaxed text-danube-900 dark:text-danube-100 italic">
                  "{TESTIMONIALS[currentIndex].quote}"
                </p>

                {/* Author Info */}
                <div className="flex items-center space-x-4 pt-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary font-bold text-md border border-primary/20">
                    {TESTIMONIALS[currentIndex].initials}
                  </div>
                  <div className="text-left">
                    <h4 className="text-base font-semibold text-danube-950 dark:text-danube-50">{TESTIMONIALS[currentIndex].name}</h4>
                    <p className="text-xs text-muted-foreground">{TESTIMONIALS[currentIndex].role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Navigation Controls */}
          <div className="flex justify-center md:justify-between items-center mt-8 md:absolute md:inset-y-0 md:left-0 md:right-0 md:mt-0 pointer-events-none px-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePrev}
              className="pointer-events-auto h-10 w-10 rounded-full border-border bg-card/60 hover:bg-card mr-4 md:mr-0 md:-translate-x-1/2"
              aria-label="Previous Testimonial"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleNext}
              className="pointer-events-auto h-10 w-10 rounded-full border-border bg-card/60 hover:bg-card md:translate-x-1/2"
              aria-label="Next Testimonial"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

        </div>

      </div>
    </section>
  )
}
