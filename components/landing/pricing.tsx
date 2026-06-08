"use client"

import * as React from "react"
import Link from "next/link"
import { Check } from "lucide-react"
import { Button } from "../ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../ui/card"
import gsap from "gsap"

export function Pricing() {
  const [billingCycle, setBillingCycle] = React.useState<"monthly" | "yearly">("monthly")
  const pricingRef = React.useRef<HTMLDivElement>(null)

  const toggleBilling = (cycle: "monthly" | "yearly") => {
    if (cycle === billingCycle) return
    
    // Quick GSAP animate-fade for pricing text
    gsap.fromTo(".price-val", 
      { opacity: 0.4, y: -5 },
      { opacity: 1, y: 0, duration: 0.3 }
    )
    setBillingCycle(cycle)
  }

  return (
    <section id="pricing" ref={pricingRef} className="py-20 lg:py-28 relative scroll-mt-16">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 flex flex-col space-y-4">
          <h2 className="text-base font-semibold text-primary dark:text-danube-300 uppercase tracking-widest font-lekton">Flexible Plans</h2>
          <p className="text-3xl font-bold tracking-tight sm:text-4xl text-danube-950 dark:text-danube-50 font-cousine">
            Fair pricing for authentic writing
          </p>
          <p className="text-sm text-muted-foreground font-rubik">
            Choose the workflow scale that matches your publishing frequency. Cancel anytime.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center pt-4">
            <div className="relative flex rounded-full bg-card border border-border p-1">
              <button
                onClick={() => toggleBilling("monthly")}
                className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                  billingCycle === "monthly" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Billed Monthly
              </button>
              <button
                onClick={() => toggleBilling("yearly")}
                className={`relative px-4 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer flex items-center space-x-1.5 ${
                  billingCycle === "yearly" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>Billed Annually</span>
                <span className="hidden sm:inline-block bg-green-500/10 text-green-500 text-[9px] font-bold px-1.5 py-0.5 rounded-full border border-green-500/20">
                  Save 25%
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch max-w-7xl mx-auto pt-4">
          
          {/* Card 1: Free */}
          <Card className="border-border/60 bg-card/45 backdrop-blur-md flex flex-col justify-between hoverable">
            <div>
              <CardHeader className="p-5">
                <CardTitle className="text-base font-bold font-cousine">Free Starter</CardTitle>
                <CardDescription className="min-h-[40px] text-xs font-rubik">Test our writing modes with zero commitment.</CardDescription>
                <div className="pt-3 flex items-baseline">
                  <span className="text-3xl font-extrabold text-danube-950 dark:text-danube-50 font-cousine">$0</span>
                  <span className="ml-1 text-xs text-muted-foreground font-rubik">/ forever</span>
                </div>
              </CardHeader>
              <CardContent className="px-5 py-4 border-t border-border/20">
                <ul className="space-y-3 font-rubik text-xs text-muted-foreground">
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>2,000 words per month</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>1,000 max words per input</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>Standard processing speed</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>Casual & Professional tones</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>Natural Writing mode</span>
                  </li>
                </ul>
              </CardContent>
            </div>
            <CardFooter className="p-5 border-t border-border/20 bg-accent/5">
              <Link href="/register" className="w-full">
                <Button variant="outline" className="w-full text-xs">Get Started</Button>
              </Link>
            </CardFooter>
          </Card>

          {/* Card 2: Starter */}
          <Card className="border-border/60 bg-card/45 backdrop-blur-md flex flex-col justify-between hoverable">
            <div>
              <CardHeader className="p-5">
                <CardTitle className="text-base font-bold font-cousine">Starter</CardTitle>
                <CardDescription className="min-h-[40px] text-xs font-rubik">For students and creators humanizing short-form copy.</CardDescription>
                <div className="pt-3 flex items-baseline">
                  <span className="price-val text-3xl font-extrabold text-danube-950 dark:text-danube-50 font-cousine">
                    {billingCycle === "monthly" ? "$12" : "$9"}
                  </span>
                  <span className="ml-1 text-xs text-muted-foreground font-rubik">/ month</span>
                </div>
                {billingCycle === "yearly" && (
                  <p className="text-[10px] font-semibold text-green-500 pt-1">$108 billed annually</p>
                )}
              </CardHeader>
              <CardContent className="px-5 py-4 border-t border-border/20">
                <ul className="space-y-3 font-rubik text-xs text-muted-foreground">
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span className="text-foreground"><strong>30,000 words</strong> per month</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>1,500 max words per input</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>10x priority queue speed</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>Advanced Humanization</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>3 writing tones included</span>
                  </li>
                </ul>
              </CardContent>
            </div>
            <CardFooter className="p-5 border-t border-border/20 bg-accent/5">
              <Link href="/register" className="w-full">
                <Button variant="outline" className="w-full text-xs">Choose Starter</Button>
              </Link>
            </CardFooter>
          </Card>

          {/* Card 3: Pro (Featured) */}
          <Card className="border-primary bg-primary/5 shadow-premium flex flex-col justify-between relative scale-[1.03] sm:scale-100 lg:scale-[1.03] hoverable">
            <div>
              <CardHeader className="p-5">
                <div className="mb-2">
                  <span className="inline-block bg-primary/20 text-primary text-[9px] font-extrabold uppercase px-2 py-0.5 rounded border border-primary/30 tracking-wider">
                    Most Popular
                  </span>
                </div>
                <CardTitle className="text-base font-bold font-cousine text-primary">Pro Humanizer</CardTitle>
                <CardDescription className="min-h-[40px] text-xs font-rubik">For active content developers requiring premium writing quality.</CardDescription>
                <div className="pt-3 flex items-baseline">
                  <span className="price-val text-3xl font-extrabold text-danube-950 dark:text-danube-50 font-cousine">
                    {billingCycle === "monthly" ? "$24" : "$18"}
                  </span>
                  <span className="ml-1 text-xs text-muted-foreground font-rubik">/ month</span>
                </div>
                {billingCycle === "yearly" && (
                  <p className="text-[10px] font-semibold text-green-500 pt-1">$216 billed annually</p>
                )}
              </CardHeader>
              <CardContent className="px-5 py-4 border-t border-border/20">
                <ul className="space-y-3 font-rubik text-xs text-muted-foreground">
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span className="text-foreground"><strong>100,000 words</strong> per month</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span className="text-foreground">3,000 max words per input</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span className="text-foreground">VIP queue speed processing</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span className="text-foreground"><strong>Premium Humanization</strong> quality</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>All tones & Restructuring</span>
                  </li>
                </ul>
              </CardContent>
            </div>
            <CardFooter className="p-5 border-t border-border/20 bg-primary/10">
              <Link href="/register" className="w-full">
                <Button variant="primary" className="w-full text-xs shadow-sm">Upgrade to Pro</Button>
              </Link>
            </CardFooter>
          </Card>

          {/* Card 4: Unlimited */}
          <Card className="border-border/60 bg-card/45 backdrop-blur-md flex flex-col justify-between hoverable">
            <div>
              <CardHeader className="p-5">
                <CardTitle className="text-base font-bold font-cousine">Unlimited</CardTitle>
                <CardDescription className="min-h-[40px] text-xs font-rubik">For high-volume creators and agencies writing at scale.</CardDescription>
                <div className="pt-3 flex items-baseline">
                  <span className="price-val text-3xl font-extrabold text-danube-950 dark:text-danube-50 font-cousine">
                    {billingCycle === "monthly" ? "$49" : "$36"}
                  </span>
                  <span className="ml-1 text-xs text-muted-foreground font-rubik">/ month</span>
                </div>
                {billingCycle === "yearly" && (
                  <p className="text-[10px] font-semibold text-green-500 pt-1">$432 billed annually</p>
                )}
              </CardHeader>
              <CardContent className="px-5 py-4 border-t border-border/20">
                <ul className="space-y-3 font-rubik text-xs text-muted-foreground">
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span className="text-foreground"><strong>500,000 words</strong> per month</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>5,000 max words per input</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>Highest priority VIP processing</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>Premium styling presets</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="mr-2.5 h-4 w-4 text-primary shrink-0" />
                    <span>Fair Use Policy applies</span>
                  </li>
                </ul>
              </CardContent>
            </div>
            <CardFooter className="p-5 border-t border-border/20 bg-accent/5">
              <Link href="/register" className="w-full">
                <Button variant="outline" className="w-full text-xs">Choose Unlimited</Button>
              </Link>
            </CardFooter>
          </Card>

        </div>

      </div>
    </section>
  )
}
