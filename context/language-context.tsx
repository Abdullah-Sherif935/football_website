
"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'
import { Locale, translations } from '@/translations'

type LanguageContextType = {
    locale: Locale
    setLocale: (locale: Locale) => void
    t: any
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>('ar')

    // Load from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('pitch-perfect-locale') as Locale
        if (saved && (saved === 'ar' || saved === 'en')) {
            setLocaleState(saved)
        }
    }, [])

    const setLocale = (newLocale: Locale) => {
        setLocaleState(newLocale)
        localStorage.setItem('pitch-perfect-locale', newLocale)
    }

    const t = translations[locale]

    return (
        <LanguageContext.Provider value={{ locale, setLocale, t }}>
            <div dir={locale === 'ar' ? 'rtl' : 'ltr'} className={locale === 'ar' ? 'font-arabic' : ''}>
                {children}
            </div>
        </LanguageContext.Provider>
    )
}

export function useLanguage() {
    const context = useContext(LanguageContext)
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider')
    }
    return context
}
