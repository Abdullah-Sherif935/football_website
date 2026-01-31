
"use client"

import { useLanguage } from "@/context/language-context"
import { Button } from "@/components/ui/button"
import { Languages } from "lucide-react"

export function LanguageToggle() {
    const { locale, setLocale, t } = useLanguage()

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
            className="gap-2 w-full justify-start font-bold"
        >
            <Languages className="w-4 h-4" />
            <span>{t.common.languageName}</span>
        </Button>
    )
}
