"use client"

import type React from "react"

import { useState, useEffect, Suspense } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Eye, EyeOff, MessageSquare, UserCog } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/lib/auth/auth-context"
import { getSupabaseClient } from "@/lib/supabase/client"
import { MainNav } from "@/components/main-nav"
import { TooltipDemo } from "@/components/ui/tooltip-demo"

function AdminLoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { signIn, signOut } = useAuth()

  // Check for redirect parameters
  useEffect(() => {
    const errorParam = searchParams.get("error")
    if (errorParam === "insufficient_permissions") {
      setError("You do not have permission to access the admin panel.")
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      const { error: signInError, data } = await signIn(email, password)

      if (signInError) {
        console.error("Sign in error:", signInError)
        setError(signInError.message)
        return
      }

      if (!data?.user) {
        setError("Authentication failed - no user data received")
        return
      }

      console.log("User authenticated:", data.user.email)

      // Check if user has admin role
      const supabase = getSupabaseClient()
      
      // Try to find user by auth ID
      let { data: userData, error: userError } = await supabase
        .from("users")
        .select("role, email")
        .eq("id", data.user.id)
        .single()

      // If not found by ID, try to find by email and link the accounts
      if (userError || !userData) {
        console.log("User not found by ID, trying by email...")
        const { data: userByEmail, error: emailError } = await supabase
          .from("users")
          .select("role, email")
          .eq("email", data.user.email)
          .single()

        if (emailError || !userByEmail) {
          console.error("User not found in users table:", emailError)
          
          // Auto-create admin user for specific emails
          const adminEmails = [
            "wasiqshairzad444@gmail.com",
            "admin@globalnonprofitsguide.org"
          ]
          
          if (adminEmails.includes(data.user.email || "")) {
            console.log("Creating admin user in users table...")
            const { error: insertError } = await supabase
              .from("users")
              .insert({
                id: data.user.id,
                email: data.user.email,
                role: "admin"
              })

            if (insertError) {
              console.error("Failed to create admin user:", insertError)
              setError("Failed to create admin user. Please contact administrator.")
              await signOut()
              return
            }

            console.log("Admin user created successfully")
            setSuccess("Admin user created! Redirecting to dashboard...")
            
            setTimeout(() => {
              router.push("/admin")
            }, 1500)
            return
          } else {
            setError("User not found in system. Please contact administrator to request access.")
            await signOut()
            return
          }
        }

        // Update the user record with the auth ID
        const { error: updateError } = await supabase
          .from("users")
          .update({ id: data.user.id })
          .eq("email", data.user.email)
        
        if (updateError) {
          console.error("Failed to update user ID:", updateError)
        }

        userData = userByEmail
      }

      console.log("User data from users table:", userData)

      if (userData.role !== "admin") {
        setError("You do not have permission to access the admin panel")
        await signOut()
        return
      }

      console.log("Admin access granted, redirecting...")
      setSuccess("Login successful! Redirecting to dashboard...")
      
      // Small delay to show success message
      setTimeout(() => {
        router.push("/admin")
      }, 1000)

    } catch (err) {
      console.error("Login error:", err)
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex h-24 md:h-28 items-center justify-between">
            <div className="flex items-center">
              <Link href="/" className="flex items-center">
                <Image
                  src="/logo.png"
                  alt="Global Nonprofits Guide Logo"
                  width={200}
                  height={60}
                  className="h-16 w-auto"
                  priority
                />
              </Link>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center">
              <MainNav />
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/chat" className="hidden sm:block">
                <Button variant="outline" size="sm" className="border-[#00203b] text-[#00203b] hover:bg-[#00203b] hover:text-white">
                  <MessageSquare className="mr-2 h-4 w-4" /> 
                  <span className="hidden md:inline">Chat with AI</span>
                  <span className="md:hidden">Chat</span>
                </Button>
              </Link>
              <TooltipDemo>
                <Button size="sm" className="bg-[#00203b] text-white hover:bg-[#003b6f]">
                  <span className="hidden sm:inline">ACCESS THE GUIDE</span>
                  <span className="sm:hidden">GUIDE</span>
                </Button>
              </TooltipDemo>
              <Link href="/auth/login">
                <Button variant="ghost" size="sm">
                  <UserCog className="h-4 w-4" />
                  <span className="sr-only">Admin Login</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md">
          <Card className="shadow-xl border-0">
            <CardHeader className="space-y-1 pb-6">
              <CardTitle className="text-2xl font-bold text-center text-[#00203b]">Admin Login</CardTitle>
              <CardDescription className="text-center text-gray-600">
                Enter your credentials to access the admin dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-6">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {success && (
                <Alert className="mb-6 border-green-200 bg-green-50">
                  <AlertCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">{success}</AlertDescription>
                </Alert>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    required
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      required
                      className="h-11 pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isLoading}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                </div>
                <Button
                  type="submit"
                  className="w-full h-11 bg-[#00203b] hover:bg-[#003b6f] text-white font-medium"
                  disabled={isLoading}
                >
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </CardContent>

          </Card>
        </div>
      </main>
    </div>
  )
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <AdminLoginForm />
    </Suspense>
  )
}
