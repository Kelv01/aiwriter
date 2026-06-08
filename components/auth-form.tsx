"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Sparkles, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react"
import { FaGoogle, FaGithub } from "react-icons/fa"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card"
import { cn } from "../lib/utils"
import { authClient } from "../lib/auth/auth-client"

interface AuthFormProps {
  defaultMode?: "signin" | "signup"
}

export function AuthForm({ defaultMode = "signin" }: AuthFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // URL mode override if present
  const urlMode = searchParams.get("mode") as "signin" | "signup" | null
  const [mode, setMode] = React.useState<"signin" | "signup">(urlMode || defaultMode)
  
  // Form fields
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [agreeToTerms, setAgreeToTerms] = React.useState(false)
  const [rememberMe, setRememberMe] = React.useState(false)
  
  // UI states
  const [showPassword, setShowPassword] = React.useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState(false)

  // Sync mode with URL if query changes
  React.useEffect(() => {
    if (urlMode) {
      setMode(urlMode)
    }
  }, [urlMode])

  const handleTabChange = (newMode: "signin" | "signup") => {
    setMode(newMode)
    setError(null)
    setSuccess(false)
    setName("")
    setEmail("")
    setPassword("")
    setConfirmPassword("")
    setAgreeToTerms(false)
    
    // Update URL query optionally without fully reloading
    const params = new URLSearchParams(window.location.search)
    params.set("mode", newMode)
    router.replace(`${window.location.pathname}?${params.toString()}`, { scroll: false })
  }

  const validateForm = () => {
    if (!email || !password) {
      setError("Please fill in all required fields.")
      return false
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.")
      return false
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.")
      return false
    }

    if (mode === "signup") {
      if (!name) {
        setError("Please enter your name.")
        return false
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.")
        return false
      }
      if (!agreeToTerms) {
        setError("You must agree to the Terms of Service & Privacy Policy.")
        return false
      }
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (!validateForm()) return

    setIsLoading(true)

    try {
      if (mode === "signin") {
        const { error: signInError } = await authClient.signIn.email({
          email,
          password,
        })
        if (signInError) {
          setError(signInError.message || "Invalid email or password.")
          setIsLoading(false)
          return
        }
      } else {
        const { error: signUpError } = await authClient.signUp.email({
          email,
          password,
          name,
        })
        if (signUpError) {
          setError(signUpError.message || "Failed to create account.")
          setIsLoading(false)
          return
        }
      }

      setIsLoading(false)
      setSuccess(true)
      
      // Clear forms
      setName("")
      setEmail("")
      setPassword("")
      setConfirmPassword("")
      
      // Redirect to dashboard page after showing success screen
      setTimeout(() => {
        router.push("/dashboard")
      }, 1500)
    } catch (err: any) {
      setError(err.message || "Authentication failed. Please try again.")
      setIsLoading(false)
    }
  }

  const handleSocialLogin = async (provider: "google" | "github") => {
    setIsLoading(true)
    setError(null)
    try {
      await authClient.signIn.social({
        provider,
        callbackURL: "/dashboard",
      })
    } catch (err: any) {
      setError(err.message || `Failed to sign in with ${provider}.`)
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <Card className="w-full max-w-md bg-card/65 backdrop-blur-xl border border-border/40 shadow-2xl relative overflow-hidden transition-all duration-500 transform scale-100">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-danube-500" />
        <CardContent className="flex flex-col items-center justify-center p-10 text-center space-y-6">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/20 animate-bounce">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-2xl font-bold tracking-tight">
              {mode === "signin" ? "Welcome Back!" : "Account Created!"}
            </CardTitle>
            <CardDescription className="text-md">
              {mode === "signin"
                ? "You have successfully signed in. Redirecting to your workspace..."
                : "Your account is ready. Taking you to the platform..."}
            </CardDescription>
          </div>
          <div className="w-full bg-accent/20 h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary h-full animate-[loading_1.5s_ease-in-out_infinite] rounded-full w-1/3" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md bg-card/65 backdrop-blur-xl border border-border/40 shadow-2xl relative overflow-hidden transition-all duration-300">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-danube-500" />
      
      <CardHeader className="space-y-4 pt-8 pb-4 text-center">
        {/* Logo */}
        <Link href="/" className="inline-flex items-center space-x-2 group mx-auto mb-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-transform group-hover:scale-105">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-danube-950 dark:text-danube-50">
            Qol<span className="text-primary dark:text-danube-300">human</span>
          </span>
        </Link>
        
        <div className="space-y-1">
          <CardTitle className="text-2xl font-bold tracking-tight">
            {mode === "signin" ? "Sign in to account" : "Create your account"}
          </CardTitle>
          <CardDescription className="text-sm">
            {mode === "signin" 
              ? "Transform your writing with humanized AI content" 
              : "Start humanizing your AI copy today"}
          </CardDescription>
        </div>

        {/* Tab Switcher */}
        <div className="grid w-full grid-cols-2 p-1 rounded-lg bg-accent/30 border border-border/10">
          <button
            type="button"
            onClick={() => handleTabChange("signin")}
            className={cn(
              "py-1.5 text-xs font-semibold rounded-md transition-all duration-200 cursor-pointer",
              mode === "signin"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("signup")}
            className={cn(
              "py-1.5 text-xs font-semibold rounded-md transition-all duration-200 cursor-pointer",
              mode === "signup"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Sign Up
          </button>
        </div>
      </CardHeader>

      <CardContent className="pt-2 pb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center space-x-2 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === "signup" && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground flex items-center space-x-1">
                <User className="h-3 w-3" />
                <span>Full Name</span>
              </label>
              <Input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground flex items-center space-x-1">
              <Mail className="h-3 w-3" />
              <span>Email Address</span>
            </label>
            <Input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-muted-foreground flex items-center space-x-1">
                <Lock className="h-3 w-3" />
                <span>Password</span>
              </label>
              {mode === "signin" && (
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-primary hover:text-primary-hover transition-colors"
                >
                  Forgot password?
                </Link>
              )}
            </div>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground cursor-pointer"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mode === "signup" && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground flex items-center space-x-1">
                <Lock className="h-3 w-3" />
                <span>Confirm Password</span>
              </label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isLoading}
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground cursor-pointer"
                  disabled={isLoading}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {/* Remember me / Terms Checkbox */}
          {mode === "signin" ? (
            <div className="flex items-center space-x-2 pt-1">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isLoading}
                className="h-4 w-4 rounded border-border bg-card text-primary focus:ring-ring cursor-pointer"
              />
              <label htmlFor="remember" className="text-xs font-semibold text-muted-foreground cursor-pointer select-none">
                Remember me for 30 days
              </label>
            </div>
          ) : (
            <div className="flex items-start space-x-2 pt-1">
              <input
                type="checkbox"
                id="terms"
                checked={agreeToTerms}
                onChange={(e) => setAgreeToTerms(e.target.checked)}
                disabled={isLoading}
                className="h-4 w-4 mt-0.5 rounded border-border bg-card text-primary focus:ring-ring cursor-pointer"
              />
              <label htmlFor="terms" className="text-xs font-semibold text-muted-foreground cursor-pointer select-none leading-normal">
                I agree to the{" "}
                <Link href="/terms" className="text-primary hover:text-primary-hover underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-primary hover:text-primary-hover underline">
                  Privacy Policy
                </Link>
              </label>
            </div>
          )}

          <Button type="submit" className="w-full mt-4" isLoading={isLoading}>
            {mode === "signin" ? "Sign In" : "Sign Up"}
            {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
          </Button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border/40" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2.5 text-muted-foreground font-semibold">Or continue with</span>
          </div>
        </div>

        {/* Social Logins */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleSocialLogin("google")}
            disabled={isLoading}
            className="w-full"
          >
            <FaGoogle className="mr-2 h-4 w-4 text-red-500" />
            Google
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleSocialLogin("github")}
            disabled={isLoading}
            className="w-full"
          >
            <FaGithub className="mr-2 h-4 w-4 text-foreground" />
            GitHub
          </Button>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col space-y-4 bg-accent/10 border-t border-border/20 py-4 px-6 text-center">
        <Link 
          href="/" 
          className="inline-flex items-center space-x-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to homepage</span>
        </Link>
      </CardFooter>
    </Card>
  )
}
