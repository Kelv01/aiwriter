import { Suspense } from "react"
import { AuthForm } from "../../components/auth-form"

export default function RegisterPage() {
  return (
    <main className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-background">
      {/* Decorative Background glowing effects */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-danube-500/10 blur-3xl pointer-events-none" />

      <Suspense fallback={
        <div className="w-full max-w-md h-[650px] flex items-center justify-center rounded-xl border border-border bg-card shadow-sm">
          <div className="flex flex-col items-center space-y-4">
            <svg className="animate-spin h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span className="text-sm font-semibold text-muted-foreground">Loading...</span>
          </div>
        </div>
      }>
        <AuthForm defaultMode="signup" />
      </Suspense>
    </main>
  )
}
