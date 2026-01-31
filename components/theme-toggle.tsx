"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ThemeToggle({ showLabel = true }: { showLabel?: boolean }) {
    const { theme, setTheme } = useTheme()
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) {
        return (
            <Button variant="ghost" size="icon" className="w-9 h-9 opacity-0">
                <Sun className="h-4 w-4" />
            </Button>
        )
    }

    return (
        <Button
            variant="ghost"
            size={showLabel ? "sm" : "icon"}
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className={showLabel ? "gap-2 w-full justify-start" : "w-10 h-10 rounded-full bg-white/5 border border-white/10 hover:bg-white/10"}
        >
            {theme === "light" ? (
                <Moon className="h-4 w-4 text-slate-900" />
            ) : (
                <Sun className="h-4 w-4 text-yellow-400 fill-yellow-400" />
            )}
            {showLabel && (
                <span>{theme === "light" ? 'Dark Mode' : 'Light Mode'}</span>
            )}
        </Button>
    )
}
