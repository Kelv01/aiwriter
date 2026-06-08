"use client"

import Link from "next/link"
import { HelpCircle, ArrowLeft, Home, HelpCircle as HelpIcon } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardFooter } from "../components/ui/card"

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground relative overflow-hidden px-4">
      {/* Background gradients */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[250px] h-[250px] bg-danube-400/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main card */}
      <Card className="max-w-md w-full bg-card/45 backdrop-blur-md border-border/40 relative z-10 shadow-2xl">
        <CardContent className="pt-8 pb-6 px-6 sm:px-8 text-center space-y-6">
          
          {/* Big Monospace 404 Header */}
          <div className="relative inline-block">
            <h1 className="text-8xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-primary to-danube-400 dark:to-danube-200 font-cousine select-none">
              404
            </h1>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-primary/20 text-primary px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-widest font-lekton border border-primary/30">
              Undetectable
            </div>
          </div>

          {/* Messages */}
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-danube-950 dark:text-danube-50 font-cousine">
              Page Not Found
            </h2>
            <p className="text-xs text-muted-foreground font-rubik leading-relaxed max-w-sm mx-auto">
              We scanned our database indexes, but this route could not be reconstructed. It may have been relocated or never existed.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link href="/" className="flex-1">
              <Button variant="primary" className="w-full text-xs h-10">
                <Home className="mr-2 h-4 w-4" />
                Go Home
              </Button>
            </Link>
            <Link href="/contact" className="flex-1">
              <Button variant="outline" className="w-full text-xs h-10">
                <HelpCircle className="mr-2 h-4 w-4" />
                Contact Help
              </Button>
            </Link>
          </div>

        </CardContent>

        {/* Footer section with quick link */}
        <CardFooter className="bg-accent/10 border-t border-border/20 py-4 px-6 text-center flex justify-center">
          <Link 
            href="/" 
            className="inline-flex items-center space-x-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors group"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to landing page</span>
          </Link>
        </CardFooter>
      </Card>
      
    </div>
  )
}
