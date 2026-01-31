"use client"

import * as React from "react"
import { createClient } from "@/utils/supabase/client"
import { Calendar, Users, Swords, Lock, Clock, AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { BookingModal } from "@/components/booking-modal"

import { useLanguage } from "@/context/language-context"

type SlotStatus = 'available' | 'lobby' | 'awaiting_opponent' | 'booked' | 'pending_approval'

// DB Structure match
interface Slot {
    id: string
    start_time: string // ISO String from DB
    end_time: string // ISO String from DB
    status: SlotStatus
    type?: string | null
    players_count?: number // aggregated later
    max_players?: number
    price?: number
}

const STATUS_CONFIG = {
    available: { color: "bg-green-500/10 border-green-500/50 hover:bg-green-500/20", textColor: "text-green-400", label: "Available", icon: Calendar },
    lobby: { color: "bg-orange-500/10 border-orange-500/50 hover:bg-orange-500/20", textColor: "text-orange-400", label: "Lobby Open", icon: Users },
    awaiting_opponent: { color: "bg-blue-500/10 border-blue-500/50 hover:bg-blue-500/20", textColor: "text-blue-400", label: "Awaiting Opponent", icon: Swords },
    booked: { color: "bg-red-500/10 border-red-500/50 hover:bg-red-500/20", textColor: "text-red-400", label: "Booked", icon: Lock },
    pending_approval: { color: "bg-yellow-500/10 border-yellow-500/50 hover:bg-yellow-500/20", textColor: "text-yellow-400", label: "Pending Approval", icon: Clock }
}

export function ScheduleMap() {
    const { t, locale } = useLanguage()
    const supabase = createClient()
    const [selectedDay, setSelectedDay] = React.useState(0)
    const [slots, setSlots] = React.useState<Slot[]>([])
    const [loading, setLoading] = React.useState(true)
    const [selectedSlot, setSelectedSlot] = React.useState<Slot | null>(null)
    const [isModalOpen, setIsModalOpen] = React.useState(false)

    const STATUS_CONFIG = {
        available: { color: "bg-green-500/10 border-green-500/50 hover:bg-green-500/20", textColor: "text-green-400", label: t.common.available, icon: Calendar },
        lobby: { color: "bg-orange-500/10 border-orange-500/50 hover:bg-orange-500/20", textColor: "text-orange-400", label: t.common.lobby, icon: Users },
        awaiting_opponent: { color: "bg-blue-500/10 border-blue-500/50 hover:bg-blue-500/20", textColor: "text-blue-400", label: t.common.vs, icon: Swords },
        booked: { color: "bg-red-500/10 border-red-500/50 hover:bg-red-500/20", textColor: "text-red-400", label: t.common.booked, icon: Lock },
        pending_approval: { color: "bg-yellow-500/10 border-yellow-500/50 hover:bg-yellow-500/20", textColor: "text-yellow-400", label: t.common.pending, icon: Clock }
    }

    const handleSlotClick = (slot: Slot) => {
        setSelectedSlot(slot)
        setIsModalOpen(true)
    }

    // Generate next 5 days for Tabs
    const days = React.useMemo(() => {
        const d = []
        for (let i = 0; i < 5; i++) {
            const date = new Date()
            date.setDate(date.getDate() + i)
            d.push(date)
        }
        return d
    }, [])

    // Fetch Slots logic
    const fetchSlots = React.useCallback(async () => {
        setLoading(true)
        const targetDate = days[selectedDay]

        // Start of day (00:00)
        const start = new Date(targetDate)
        start.setHours(0, 0, 0, 0)

        // End of day (23:59) -- Actually passing into next day due to night games
        const end = new Date(targetDate)
        end.setHours(23, 59, 59, 999)
        // Adjust for "Late Night" slots (up to 3 AM next day)
        end.setDate(end.getDate() + 1)
        end.setHours(3, 0, 0, 0)

        const { data, error } = await supabase
            .from('slots')
            .select('*')
            .gte('start_time', start.toISOString())
            .lt('start_time', end.toISOString())
            .order('start_time', { ascending: true })

        if (!error && data) {
            setSlots(data as Slot[])
        }
        setLoading(false)
    }, [selectedDay, days, supabase])

    // Initial Fetch & Realtime Subscription
    React.useEffect(() => {
        fetchSlots()

        // Realtime Subscription
        const channel = supabase
            .channel('realtime-slots')
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'slots'
            }, (payload) => {
                // Determine if the change affects the current view
                // For simplicity MVP: just re-fetch to ensure consistency
                // Optimization: update local state based on payload.new
                console.log("Realtime update received!", payload)
                fetchSlots()
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [fetchSlots, supabase])

    function formatTime(isoString: string) {
        const date = new Date(isoString)
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    }

    return (
        <div className="w-full max-w-6xl mx-auto p-4 space-y-8">
            {/* Day Tabs */}
            <div className="flex space-x-2 overflow-x-auto pb-4 scrollbar-hide">
                {days.map((date, index) => {
                    const isSelected = selectedDay === index
                    return (
                        <button
                            key={index}
                            onClick={() => setSelectedDay(index)}
                            className={cn(
                                "flex flex-col items-center min-w-[100px] p-4 rounded-xl border transition-all duration-300",
                                isSelected
                                    ? "bg-primary text-primary-foreground border-primary shadow-lg scale-105"
                                    : "bg-card text-card-foreground border-border hover:border-primary/50"
                            )}
                        >
                            <span className="text-sm font-medium opacity-80">{date.toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'short' })}</span>
                            <span className="text-2xl font-bold">{date.getDate()}</span>
                        </button>
                    )
                })}
            </div>

            {/* Content Area */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="w-10 h-10 animate-spin text-primary" />
                </div>
            ) : slots.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground border-2 border-dashed rounded-xl">
                    <p>{t.common.noSlots}</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {slots.map((slot) => {
                        // Safe check for status if DB has unexpected values
                        const statusKey = STATUS_CONFIG[slot.status] ? slot.status : 'available'
                        const config = STATUS_CONFIG[statusKey]
                        const Icon = config.icon

                        return (
                            <Card
                                key={slot.id}
                                className={cn(
                                    "relative group overflow-hidden border-2 transition-all duration-300 cursor-pointer backdrop-blur-sm",
                                    config.color
                                )}
                                onClick={() => handleSlotClick(slot)}
                            >
                                <div className="p-6 flex flex-col h-full justify-between gap-4">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2">
                                            <Clock className="w-4 h-4 opacity-70" />
                                            <span className="text-xl font-bold tracking-tight">{formatTime(slot.start_time)}</span>
                                        </div>
                                        <Badge variant="outline" className={cn("border-2 font-bold", config.textColor, "border-current")}>
                                            {config.label}
                                        </Badge>
                                    </div>

                                    <div className="space-y-2">
                                        {/* Dynamic content based on slot type would go here */}
                                        <div className="text-sm opacity-70">
                                            {slot.status === 'available' && (locale === 'ar' ? "متاح للحجز" : "Open for booking")}
                                            {slot.status === 'booked' && (locale === 'ar' ? "تم تأكيد الحجز" : "Confirmed Booking")}
                                            {slot.status === 'pending_approval' && (locale === 'ar' ? "بانتظار التأكيد" : "Awaiting Confirmation")}
                                            {slot.status === 'lobby' && (locale === 'ar' ? "انضم للتجمع" : "Join the Lobby")}
                                        </div>
                                    </div>

                                    <div className="pt-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className={cn(
                                                "w-full font-bold transition-all",
                                                slot.status === 'available' && "bg-primary/10 hover:bg-primary text-primary hover:text-white",
                                                slot.status === 'pending_approval' && "bg-yellow-500/10 hover:bg-yellow-500 text-yellow-500 hover:text-white",
                                                slot.status === 'booked' && "opacity-50 cursor-not-allowed",
                                                slot.status === 'lobby' && "bg-orange-500/10 hover:bg-orange-500 text-orange-500 hover:text-white"
                                            )}
                                            disabled={slot.status === 'booked' || slot.status === 'awaiting_opponent'}
                                            onClick={() => {
                                                setSelectedSlot(slot)
                                                setIsModalOpen(true)
                                            }}
                                        >
                                            {slot.status === 'booked' ? t.common.booked :
                                                slot.status === 'pending_approval' ? t.common.pendingButton : t.common.bookNow}
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        )
                    })}
                </div>
            )}

            <BookingModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                slot={selectedSlot}
            />
        </div>
    )
}
