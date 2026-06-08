"use client"

import { Sparkles } from "lucide-react"

export default function RootLoading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/95 backdrop-blur-md transition-opacity duration-300">
      
      {/* Container for creative Loader */}
      <div className="relative flex flex-col items-center space-y-6">
        
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-primary/25 rounded-full blur-2xl animate-pulse" />
        
        {/* Outer Rotating Arc */}
        <div className="relative h-16 w-16">
          <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-primary animate-spin" />
          <div className="absolute inset-2 rounded-full border-b-2 border-l-2 border-danube-400/30 animate-[spin_1.5s_linear_infinite_reverse]" />
          
          {/* Inner Pulsing Sparkles Icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-primary animate-pulse" />
          </div>
        </div>

        {/* Text */}
        <div className="text-center space-y-1.5 z-10">
          <h2 className="text-sm font-bold tracking-widest uppercase text-danube-950 dark:text-danube-50 font-lekton">
            Qolhuman
          </h2>
          <p className="text-[10px] text-muted-foreground font-rubik tracking-wider animate-pulse">
            Humanizing your experience...
          </p>
        </div>

      </div>
      
    </div>
  )
}
