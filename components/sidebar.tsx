
"use client"

import * as React from "react"
import { Menu, X, User, ShieldCheck, LogOut, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/language-context"
import { ThemeToggle } from "./theme-toggle"
import { LanguageToggle } from "./language-toggle"
import Link from "next/link"
import { createClient } from "@/utils/supabase/client"
import { cn } from "@/lib/utils"

export function Sidebar() {
    const [isOpen, setIsOpen] = React.useState(false)
    const [isAdmin, setIsAdmin] = React.useState(false)
    const [isLoggedIn, setIsLoggedIn] = React.useState(false)
    const { t, locale } = useLanguage()
    const supabase = createClient()

    React.useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setIsLoggedIn(true)
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', user.id)
                    .single()
                setIsAdmin(profile?.role === 'admin')
            }
        }
        checkUser()
    }, [supabase])

    const toggleSidebar = () => setIsOpen(!isOpen)

    return (
        <>
            {/* Trigger Button */}
            <Button
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="fixed top-4 right-4 z-50 bg-background/50 backdrop-blur-md border border-white/10 rounded-full shadow-lg"
            >
                <Menu className="w-5 h-5" />
            </Button>

            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity"
                    onClick={toggleSidebar}
                />
            )}

            {/* Sidebar Shell */}
            <div
                className={cn(
                    "fixed top-0 bottom-0 right-0 w-72 bg-card text-card-foreground z-50 shadow-2xl transition-transform duration-300 transform",
                    isOpen ? "translate-x-0" : "translate-x-full",
                    locale === 'ar' ? "font-arabic" : ""
                )}
            >
                <div className="p-6 flex flex-col h-full">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-xl font-black italic text-primary">{t.common.appName}</h2>
                        <Button variant="ghost" size="icon" onClick={toggleSidebar}>
                            <X className="w-5 h-5" />
                        </Button>
                    </div>

                    {/* Nav Items */}
                    <nav className="flex-1 space-y-2">
                        <Link href="/" onClick={toggleSidebar} className="flex items-center gap-3 p-3 rounded-xl hover:bg-primary/10 transition-colors">
                            <Home className="w-5 h-5 text-primary" />
                            <span className="font-bold">{locale === 'ar' ? 'الرئيسية' : 'Home'}</span>
                        </Link>

                        {isLoggedIn && (
                            <Link href="/account" onClick={toggleSidebar} className="flex items-center gap-3 p-3 rounded-xl hover:bg-primary/10 transition-colors">
                                <User className="w-5 h-5 text-primary" />
                                <span className="font-bold">{t.common.account}</span>
                            </Link>
                        )}

                        {isAdmin && (
                            <Link href="/account" onClick={toggleSidebar} className="flex items-center gap-3 p-3 rounded-xl hover:bg-primary/10 border border-primary/20 transition-colors">
                                <ShieldCheck className="w-5 h-5 text-red-500" />
                                <span className="font-bold text-red-500">{t.common.adminPanel}</span>
                            </Link>
                        )}

                        {!isLoggedIn && (
                            <Link href="/login" onClick={toggleSidebar} className="flex items-center gap-3 p-3 rounded-xl hover:bg-primary/10 transition-colors">
                                <LogOut className="w-5 h-5 text-primary" />
                                <span className="font-bold">{t.common.login}</span>
                            </Link>
                        )}
                    </nav>

                    {/* Footer / Settings */}
                    <div className="border-t border-white/10 pt-6 space-y-4">
                        <div className="bg-muted/50 rounded-2xl p-2">
                            <LanguageToggle />
                            <ThemeToggle />
                        </div>

                        {isLoggedIn && (
                            <Button
                                variant="destructive"
                                className="w-full rounded-xl gap-2 font-bold"
                                onClick={async () => {
                                    await supabase.auth.signOut()
                                    window.location.reload()
                                }}
                            >
                                <LogOut className="w-4 h-4" />
                                {t.common.logout}
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}
