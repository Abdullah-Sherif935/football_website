"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Users, User, Shield, Trophy, Loader2 } from "lucide-react"
import { bookSlot, joinLobby } from "@/app/booking/actions"

// Types matching our DB
interface Slot {
    id: string
    start_time: string
    end_time: string
    status: 'available' | 'lobby' | 'awaiting_opponent' | 'booked' | 'pending_approval'
    type?: string | null
    price?: number
}

interface Participant {
    id: string
    user_id: string
    position: string | null
    full_name?: string // Joined from profile
}

interface BookingModalProps {
    isOpen: boolean
    onClose: () => void
    slot: Slot | null
}

import { useLanguage } from "@/context/language-context"

export function BookingModal({ isOpen, onClose, slot }: BookingModalProps) {
    const { t, locale } = useLanguage()
    const [step, setStep] = React.useState<'initial' | 'lobby_setup' | 'confirm'>('initial')
    const [selectedMode, setSelectedMode] = React.useState<'full' | 'lobby' | null>(null)
    const [position, setPosition] = React.useState<string | null>(null)
    const [isLoading, setIsLoading] = React.useState(false)

    // Reset state when modal opens/closes
    React.useEffect(() => {
        if (isOpen) {
            setStep('initial')
            setSelectedMode(null)
            setPosition(null)
            setIsLoading(false)
        }
    }, [isOpen])

    if (!slot) return null

    const formatTime = (isoString: string) => {
        return new Date(isoString).toLocaleTimeString(locale === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    }

    const handleConfirm = async () => {
        setIsLoading(true)
        try {
            if (selectedMode === 'full') {
                const res = await bookSlot(slot.id, 'full')
                if (res?.error) {
                    alert(res.error)
                } else {
                    onClose()
                }
            } else {
                if (step === 'initial') {
                    setStep('lobby_setup')
                } else if (step === 'lobby_setup') {
                    setStep('confirm')
                } else if (step === 'confirm') {
                    if (slot.status === 'available') {
                        // Start Lobby
                        const resStart = await bookSlot(slot.id, 'lobby')
                        if (resStart?.error) {
                            alert(resStart.error)
                            setIsLoading(false)
                            return
                        }

                        if (position) {
                            const resJoin = await joinLobby(slot.id, position)
                            if (resJoin?.error) {
                                alert("Lobby started but failed to join: " + resJoin.error)
                            } else {
                                onClose()
                            }
                        }
                    } else {
                        // Join Existing Lobby
                        if (position) {
                            const res = await joinLobby(slot.id, position)
                            if (res?.error) {
                                alert(res.error)
                            } else {
                                onClose()
                            }
                        }
                    }
                }
            }
        } catch (e) {
            console.error(e)
            alert("An unexpected error occurred")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px] bg-card/95 backdrop-blur-xl border-white/10">
                <DialogHeader>
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-primary border-primary/50">
                            {new Date(slot.start_time).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                        </Badge>
                        <Badge variant="secondary" className="font-mono">
                            {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
                        </Badge>
                    </div>
                    <DialogTitle className="text-2xl font-black tracking-tight">
                        {slot.status === 'available' ? t.booking.modalTitle : t.booking.modalTitle}
                    </DialogTitle>
                    <DialogDescription>
                        {t.booking.selectMode}
                    </DialogDescription>
                </DialogHeader>

                {/* STEP 1: INITIAL SELECTION */}
                {step === 'initial' && slot.status === 'available' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                        <Card
                            className="p-4 cursor-pointer hover:border-primary transition-all hover:bg-primary/5 group relative overflow-hidden"
                            onClick={() => { setSelectedMode('full'); setStep('confirm'); }}
                        >
                            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Shield className="w-24 h-24" />
                            </div>
                            <div className="relative z-10 space-y-2">
                                <h3 className="font-bold text-lg flex items-center gap-2">
                                    <Shield className="w-5 h-5 text-primary" />
                                    {t.booking.fullField}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    {t.booking.fullFieldSub}
                                </p>
                                <div className="pt-2">
                                    <span className="font-mono text-xl font-bold text-primary">{locale === 'ar' ? '١٥٠.٠٠ جم' : '$150.00'}</span>
                                </div>
                            </div>
                        </Card>

                        <Card
                            className="p-4 cursor-pointer hover:border-orange-500 transition-all hover:bg-orange-500/5 group relative overflow-hidden"
                            onClick={() => { setSelectedMode('lobby'); setStep('lobby_setup'); }}
                        >
                            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Users className="w-24 h-24 text-orange-500" />
                            </div>
                            <div className="relative z-10 space-y-2">
                                <h3 className="font-bold text-lg flex items-center gap-2 text-orange-400">
                                    <Users className="w-5 h-5" />
                                    {t.booking.joinLobby}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    {t.booking.joinLobbySub}
                                </p>
                                <div className="pt-2">
                                    <span className="font-mono text-xl font-bold text-orange-400">{locale === 'ar' ? '١٥.٠٠ جم' : '$15.00'}</span>
                                    <span className="text-xs text-muted-foreground"> / {locale === 'ar' ? 'لاعب' : 'player'}</span>
                                </div>
                            </div>
                        </Card>
                    </div>
                )}

                {/* STEP 2: LOBBY SETUP */}
                {step === 'lobby_setup' && (
                    <div className="space-y-6 py-4">
                        <div className="space-y-2">
                            <h3 className="text-lg font-medium">{t.booking.selectPosition}</h3>
                            <div className="grid grid-cols-4 gap-2">
                                {['GK', 'DEF', 'MID', 'FWD'].map((pos) => (
                                    <Button
                                        key={pos}
                                        variant={position === pos ? "default" : "outline"}
                                        className={position === pos ? "bg-orange-500 hover:bg-orange-600" : "hover:border-orange-500/50"}
                                        onClick={() => setPosition(pos)}
                                    >
                                        {pos}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="p-4 bg-muted/50 rounded-lg flex items-center gap-3">
                            <Trophy className="w-5 h-5 text-yellow-500" />
                            <div className="text-sm">
                                <p className="font-bold">Reputation Stakes</p>
                                <p className="text-muted-foreground">Completing this match will earn you +5 Rep.</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* STEP 3: CONFIRMATION */}
                {step === 'confirm' && (
                    <div className="py-6 text-center space-y-4">
                        <div className="text-4xl">⚽</div>
                        <h3 className="text-xl font-bold">{t.booking.readyToKickoff}</h3>
                        <p className="text-muted-foreground">
                            {selectedMode === 'full' ? t.booking.fullField : `${t.booking.joinLobby} (${position})`}
                        </p>
                    </div>
                )}

                <DialogFooter className="gap-2 sm:gap-x-2">
                    {step !== 'initial' && (
                        <Button variant="ghost" onClick={() => setStep(selectedMode === 'full' ? 'initial' : (step === 'confirm' ? 'lobby_setup' : 'initial'))} disabled={isLoading}>
                            {t.booking.back}
                        </Button>
                    )}
                    <Button
                        className="w-full sm:w-auto font-bold bg-white text-black hover:bg-gray-200"
                        disabled={(step === 'lobby_setup' && !position) || isLoading}
                        onClick={step === 'lobby_setup' ? () => setStep('confirm') : handleConfirm}
                    >
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {step === 'lobby_setup' ? t.booking.continue : t.booking.confirmBooking}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
