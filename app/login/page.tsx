"use client"

import { login, signup } from './actions'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useState } from 'react'
import { Loader2 } from "lucide-react"

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    const handleAction = async (formData: FormData, action: typeof login) => {
        setIsLoading(true)
        setErrorMessage(null)
        try {
            const result = await action(formData)
            if (result?.error) {
                setErrorMessage(result.error)
            }
        } catch (e) {
            setErrorMessage("An unexpected error occurred.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center p-4 bg-background relative overflow-hidden">
            {/* Background Accents */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-30 animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl opacity-30" />
            </div>

            <div className="w-full max-w-md space-y-8">
                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold tracking-tight">Welcome Back</h1>
                    <p className="text-muted-foreground">Sign in to manage your team and bookings.</p>
                </div>

                <div className="grid gap-6">
                    {/* Login Form */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Login / Sign Up</CardTitle>
                            <CardDescription>Enter your email below to login or create a new account.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="email">Email</label>
                                    <input
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="m.salah@liverpool.com"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="password">Password</label>
                                    <input
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        id="password"
                                        name="password"
                                        type="password"
                                        required
                                    />
                                </div>

                                {errorMessage && (
                                    <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm font-medium">
                                        {errorMessage}
                                    </div>
                                )}

                                <div className="flex gap-4 pt-2">
                                    <Button
                                        formAction={(formData) => handleAction(formData, login)}
                                        className="w-full font-bold"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Log In"}
                                    </Button>
                                    <Button
                                        formAction={(formData) => handleAction(formData, signup)}
                                        variant="secondary"
                                        className="w-full font-bold"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Sign Up"}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
