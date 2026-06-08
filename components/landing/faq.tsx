"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "../../lib/utils"
import gsap from "gsap"

const FAQS = [
  {
    question: "How does Qolhuman make text sound human?",
    answer: "Unlike simple text spinners that merely replace words with synonyms, Qolhuman analyzes your content semantically. It completely restructures sentences, varies paragraph lengths, removes redundant robotic patterns, and adjusts vocabulary to mimic top-tier human copywriters."
  },
  {
    question: "Will Qolhuman content read naturally as human-written?",
    answer: "Yes, our models are specifically optimized to remove structural robotic signatures (such as low perplexity and burstiness) that make text feel artificial. Qolhuman consistently refines your text to match natural human writing styles."
  },
  {
    question: "Does it alter the original meaning of my text?",
    answer: "No. Qolhuman preserves the semantic meaning, technical facts, and core structure of your content. It only edits styling, readability, and sentence flow to ensure it reads naturally and professionally."
  },
  {
    question: "What writing tones are supported?",
    answer: "We offer four core modes: Professional (great for reports and corporate communications), Casual (for blogs and newsletters), Academic (for essays and research drafts), and Conversational (for social media posts)."
  },
  {
    question: "Is there a limit to how many times I can rewrite?",
    answer: "Free tier users get 2,000 words per month. We also offer Starter (30,000 words/mo), Pro (100,000 words/mo), and Unlimited plans to match your content volume requirements."
  }
]

export function FAQ() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(null)
  const answersRef = React.useRef<(HTMLDivElement | null)[]>([])

  const handleToggle = (idx: number) => {
    const isOpening = openIndex !== idx
    const prevOpen = openIndex

    setOpenIndex(isOpening ? idx : null)

    // Close previous if open
    if (prevOpen !== null && answersRef.current[prevOpen]) {
      gsap.to(answersRef.current[prevOpen], {
        height: 0,
        opacity: 0,
        duration: 0.3,
        ease: "power2.out"
      })
    }

    // Open clicked one
    if (isOpening && answersRef.current[idx]) {
      // Temporarily set height to auto to measure
      const el = answersRef.current[idx]
      if (el) {
        gsap.fromTo(el,
          { height: 0, opacity: 0 },
          { height: "auto", opacity: 1, duration: 0.4, ease: "power2.out" }
        )
      }
    }
  }

  return (
    <section id="faq" className="py-20 lg:py-28 bg-card/10 scroll-mt-16">
      <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col space-y-4">
          <h2 className="text-base font-semibold text-primary dark:text-danube-300 uppercase tracking-widest">Help Center</h2>
          <p className="text-3xl font-bold tracking-tight sm:text-4xl text-danube-950 dark:text-danube-50">
            Frequently asked questions
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-4">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx
            return (
              <div 
                key={idx}
                className="rounded-xl border border-border bg-card/40 overflow-hidden transition-colors duration-200"
              >
                {/* Question Toggle Header */}
                <button
                  onClick={() => handleToggle(idx)}
                  className="flex w-full items-center justify-between px-6 py-5 text-left font-semibold text-danube-950 dark:text-danube-50 hover:bg-accent/40 cursor-pointer focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className="text-base">{faq.question}</span>
                  <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-300", isOpen && "rotate-180")} />
                </button>

                {/* Answer Content Panel */}
                <div
                  ref={(el) => {
                    answersRef.current[idx] = el
                  }}
                  className="h-0 opacity-0 overflow-hidden"
                >
                  <div className="px-6 pb-6 text-sm leading-relaxed text-muted-foreground border-t border-border/20 pt-4">
                    {faq.answer}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
