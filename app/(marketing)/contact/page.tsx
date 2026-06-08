"use client"

import * as React from "react"
import Link from "next/link"
import { Mail, MapPin, MessageSquare, Send, CheckCircle2, ArrowLeft, HelpCircle } from "lucide-react"
import { Button } from "../../../components/ui/button"
import { Card, CardContent } from "../../../components/ui/card"

export default function ContactPage() {
  const [formData, setFormData] = React.useState({
    name: "",
    email: "",
    reason: "general",
    message: ""
  })
  
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isSuccess, setIsSuccess] = React.useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email || !formData.message) return

    setIsSubmitting(true)

    // Simulate API request delay
    setTimeout(() => {
      setIsSubmitting(false)
      setIsSuccess(true)
      setFormData({
        name: "",
        email: "",
        reason: "general",
        message: ""
      })
    }, 1800)
  }

  return (
    <div className="flex-grow flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative background gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-danube-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl w-full space-y-8 relative z-10">
        
        {/* Back link */}
        <div>
          <Link 
            href="/" 
            className="inline-flex items-center text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors group cursor-pointer"
          >
            <ArrowLeft className="mr-2 h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
            Back to homepage
          </Link>
        </div>

        {/* Heading */}
        <div className="text-center md:text-left max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-danube-950 dark:text-danube-50 font-cousine">
            Contact <span className="text-primary dark:text-danube-300">our team</span>
          </h1>
          <p className="mt-3 text-sm text-muted-foreground font-rubik leading-relaxed">
            Have questions about enterprise scaling, API access, or our humanizer quality options? 
            Reach out and we'll reply within 24 hours.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch pt-2">
          
          {/* Left Column: Direct Info Cards */}
          <div className="md:col-span-5 flex flex-col justify-between space-y-6">
            
            <div className="space-y-4">
              {/* Info Card 1: Email Support */}
              <Card className="bg-card/45 backdrop-blur-md border-border/40">
                <CardContent className="p-5 flex items-start space-x-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold font-lekton">
                      Direct Email
                    </h3>
                    <p className="text-sm font-semibold text-danube-950 dark:text-danube-50 mt-1 font-rubik">
                      support@qolhuman.com
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 font-rubik">
                      For bulk rates and priority inquiries.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Info Card 2: Help Desk */}
              <Card className="bg-card/45 backdrop-blur-md border-border/40">
                <CardContent className="p-5 flex items-start space-x-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold font-lekton">
                      Help Center
                    </h3>
                    <p className="text-sm font-semibold text-danube-950 dark:text-danube-50 mt-1 font-rubik">
                      docs.qolhuman.com
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 font-rubik">
                      Read guidelines, tips, and FAQ documents.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Info Card 3: Location */}
              <Card className="bg-card/45 backdrop-blur-md border-border/40">
                <CardContent className="p-5 flex items-start space-x-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold font-lekton">
                      HQ Location
                    </h3>
                    <p className="text-sm font-semibold text-danube-950 dark:text-danube-50 mt-1 font-rubik">
                      San Francisco, CA
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 font-rubik">
                      Qolhuman Inc. 100 Pine Street.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Decorative note */}
            <div className="hidden md:block bg-accent/20 border border-border/20 rounded-xl p-4 text-xs text-muted-foreground">
              <div className="flex items-center space-x-2 text-primary dark:text-danube-300 font-semibold mb-1">
                <HelpCircle className="h-4 w-4" />
                <span>Looking for instant help?</span>
              </div>
              Check our documentation first. Most questions regarding our quality standards are answered there.
            </div>

          </div>

          {/* Right Column: Contact Form */}
          <Card className="md:col-span-7 bg-card/45 backdrop-blur-md border-border/40 flex flex-col justify-between">
            <CardContent className="p-6 sm:p-8">
              {isSuccess ? (
                <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10 text-green-500 border border-green-500/20">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-danube-950 dark:text-danube-50 font-cousine">
                      Message sent successfully!
                    </h2>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto font-rubik">
                      Thank you for reaching out. A support coordinator will review your request and get back to you shortly.
                    </p>
                  </div>
                  <div className="pt-4">
                    <Button variant="outline" onClick={() => setIsSuccess(false)}>
                      Send another message
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider font-lekton">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="John Doe"
                      className="w-full text-xs bg-background border border-border rounded-lg h-10 px-3 focus:outline-none focus:ring-1 focus:ring-primary text-foreground font-rubik"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider font-lekton">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="john@example.com"
                      className="w-full text-xs bg-background border border-border rounded-lg h-10 px-3 focus:outline-none focus:ring-1 focus:ring-primary text-foreground font-rubik"
                    />
                  </div>

                  {/* Subject / Contact Reason */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider font-lekton">
                      Inquiry Category
                    </label>
                    <select
                      value={formData.reason}
                      onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                      className="w-full text-xs bg-background border border-border rounded-lg h-10 px-3 focus:outline-none focus:ring-1 focus:ring-primary text-foreground font-rubik cursor-pointer"
                    >
                      <option value="general">General Support</option>
                      <option value="enterprise">Enterprise / API Access</option>
                      <option value="billing">Billing Inquiry</option>
                      <option value="bug">Report a Bug / Issue</option>
                    </select>
                  </div>

                  {/* Message */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider font-lekton">
                      How can we help?
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                      placeholder="Please write your detailed message here..."
                      className="w-full text-xs bg-background border border-border rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-primary text-foreground font-rubik resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <Button
                      type="submit"
                      disabled={isSubmitting || !formData.name || !formData.email || !formData.message}
                      isLoading={isSubmitting}
                      className="w-full"
                    >
                      Submit Request
                      {!isSubmitting && <Send className="ml-2 h-4 w-4" />}
                    </Button>
                  </div>

                </form>
              )}
            </CardContent>
          </Card>

        </div>

      </div>
    </div>
  )
}
