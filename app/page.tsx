"use client"

import { ScheduleMap } from "@/components/schedule-map"
import { useLanguage } from "@/context/language-context"
import { MainNav } from "@/components/main-nav"

export default function Home() {
  const { t } = useLanguage()

  return (
    <main className="min-h-screen bg-background text-foreground">
      <MainNav />
      {/* Hero Section */}
      <section className="relative h-[400px] w-full flex flex-col items-center justify-center text-center p-6 overflow-hidden">
        {/* Background Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/hero-bg.png"
            alt="Stadium Background"
            className="w-full h-full object-cover opacity-40 blur-sm"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/60 to-background" />
        </div>

        {/* Content */}
        <div className="relative z-10 space-y-4 max-w-3xl mx-auto">
          <div className="inline-block px-3 py-1 bg-primary/20 text-primary border border-primary/50 rounded-full text-sm font-semibold tracking-wider uppercase backdrop-blur-md">
            {t.common.heroBadge}
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white drop-shadow-2xl">
            {t.common.heroTitleText} <span className="text-primary">{t.common.heroTitleSpan}</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            {t.common.heroSub}
          </p>
        </div>
      </section>

      {/* Main App Section */}
      <section className="container mx-auto px-4 py-8 pb-20 relative z-20 -mt-20">
        <div className="bg-card/50 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <div>
              <h2 className="text-2xl font-bold">{t.common.fieldSchedule}</h2>
              <p className="text-muted-foreground">{t.common.selectDay}</p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></span> {t.common.available}
              </div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]"></span> {t.common.lobby}
              </div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="w-3 h-3 rounded-full bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]"></span> {t.common.pending}
              </div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="w-3 h-3 rounded-full bg-red-500/50"></span> {t.common.booked}
              </div>
            </div>
          </div>

          <ScheduleMap />
        </div>
      </section>
    </main>
  )
}
