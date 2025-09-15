"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useAuthContext } from "@/lib/auth/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, AlertCircle } from "lucide-react"

export default function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuthContext()
  const searchParams = useSearchParams()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isAuthenticated) {
      window.location.href = "/dashboard"
    }
  }, [isAuthenticated])

  useEffect(() => {
    const errorParam = searchParams.get("error")
    if (errorParam) {
      switch (errorParam) {
        case "oauth_error":
          setError("Authentication failed. Please try again.")
          break
        case "missing_params":
          setError("Invalid authentication request.")
          break
        case "token_exchange_failed":
          setError("Failed to complete authentication. Please try again.")
          break
        default:
          setError("An error occurred during authentication.")
      }
    }
  }, [searchParams])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-accent/10 rounded-full">
              <Shield className="h-8 w-8 text-accent" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Secure Sign In</CardTitle>
          <CardDescription>Sign in to your account using Keycloak authentication</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button onClick={login} className="w-full" size="lg" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign In with Keycloak"}
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            <p>Secure authentication powered by OAuth2 PKCE</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
