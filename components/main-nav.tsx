"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { User, LogIn } from "lucide-react"
import { useLanguage } from "@/context/language-context"
import { createClient } from "@/utils/supabase/client"
import * as React from "react"
import { ThemeToggle } from "./theme-toggle"

export function MainNav() {
    const { t, locale } = useLanguage()
    const [user, setUser] = React.useState<any>(null)
    const supabase = createClient()

    React.useEffect(() => {
        supabase.auth.getUser().then(({ data }) => setUser(data.user))
    }, [supabase])

    return (
        <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <div className="flex items-center gap-4">
                    <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight text-xl uppercase italic">
                        <span className="text-primary">{locale === 'ar' ? 'بيتش' : 'PITCH'}</span>
                        <span>{locale === 'ar' ? 'بيرفكت' : 'PERFECT'}</span>
                    </Link>
                    <ThemeToggle showLabel={false} />
                </div>

                {/* Navigation - Hidden on mobile, handled by Sidebar */}
                <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
                    <Link href="/" className="transition-colors hover:text-primary font-bold">
                        {locale === 'ar' ? 'الرئيسية' : 'Home'}
                    </Link>
                </nav>

                {/* Auth Button */}
                <div className="flex items-center gap-4 mr-12">
                    {!user && (
                        <Button asChild className="gap-2 font-bold px-6 rounded-full">
                            <Link href="/login">
                                <LogIn className="w-4 h-4" />
                                {t.common.login}
                            </Link>
                        </Button>
                    )}
                </div>
            </div>
        </header>
    )
}
