
"use client"

import * as React from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Crown, LogOut, User, Calendar, Users, Loader2 } from 'lucide-react'
import { useLanguage } from '@/context/language-context'

export default function AccountPage() {
    const { t, locale } = useLanguage()
    const router = useRouter()
    const supabase = createClient()

    const [user, setUser] = React.useState<any>(null)
    const [profile, setProfile] = React.useState<any>(null)
    const [myBookings, setMyBookings] = React.useState<any[]>([])
    const [pendingBookings, setPendingBookings] = React.useState<any[]>([])
    const [loading, setLoading] = React.useState(true)

    const fetchData = React.useCallback(async () => {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            router.push('/login')
            return
        }
        setUser(user)

        // Fetch Profile
        const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single()
        setProfile(profileData)

        const isAdmin = profileData?.role === 'admin'

        // Fetch My Bookings
        const { data: books } = await supabase
            .from('bookings')
            .select('*, slots(start_time, end_time)')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
        setMyBookings(books || [])

        // Fetch Pending (if admin)
        if (isAdmin) {
            const { data: pBooks } = await supabase
                .from('bookings')
                .select('*, profiles(full_name, email), slots(start_time, end_time)')
                .eq('status', 'pending_approval')
            setPendingBookings(pBooks || [])
        }
        setLoading(false)
    }, [supabase, router])

    React.useEffect(() => {
        fetchData()
    }, [fetchData])

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
        )
    }

    const isAdmin = profile?.role === 'admin'

    return (
        <div className="min-h-screen pt-20 pb-12 px-4">
            <div className="container mx-auto max-w-4xl space-y-8">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight underline decoration-primary decoration-4 underline-offset-8 uppercase">
                            {t.common.account}
                        </h1>
                        <p className="text-muted-foreground mt-2">{user?.email}</p>
                    </div>
                </div>

                {/* Profile Card */}
                <Card className="bg-card/50 backdrop-blur-md border-white/10">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0 p-6">
                        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary border border-primary/30">
                            <User className="w-8 h-8" />
                        </div>
                        <div>
                            <CardTitle className="text-xl">{profile?.full_name || t.common.anonymousPlayer}</CardTitle>
                            <CardDescription>{user?.email}</CardDescription>
                        </div>
                        <div className="mr-auto flex gap-2">
                            <Badge variant={isAdmin ? "destructive" : "secondary"} className="h-7 px-3 text-sm gap-1 font-bold">
                                {isAdmin && <Crown className="w-3 h-3" />}
                                {profile?.role?.toUpperCase()}
                            </Badge>
                            <Badge variant="outline" className="h-7 px-3 text-sm font-bold border-primary/30 text-primary">
                                {t.common.reputation}: {profile?.reputation_score || 100}
                            </Badge>
                        </div>
                    </CardHeader>
                </Card>

                {isAdmin && (
                    <Card className="border-primary/20 bg-primary/5 p-6 space-y-4 shadow-xl">
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                            {t.common.adminPanel}
                        </h2>

                        <div className="grid gap-4">
                            <h3 className="text-sm font-bold text-muted-foreground flex items-center gap-2">
                                <Users className="w-4 h-4" />
                                {t.common.pendingApprovals} ({pendingBookings.length})
                            </h3>

                            {pendingBookings.length === 0 ? (
                                <p className="text-sm text-muted-foreground italic">{t.common.noPendingRequests}</p>
                            ) : (
                                <div className="space-y-3">
                                    {pendingBookings.map((b) => (
                                        <div key={b.id} className="flex items-center justify-between p-4 bg-background border border-white/10 rounded-2xl shadow-sm">
                                            <div>
                                                <p className="font-bold">{b.profiles?.full_name || t.common.anonymousPlayer}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {new Date(b.slots.start_time).toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}
                                                </p>
                                                <Badge variant="outline" className="mt-1 border-primary/20">
                                                    {b.type === 'full' ? t.booking.fullField : t.common.lobby}
                                                </Badge>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    size="sm"
                                                    className="bg-green-600 hover:bg-green-700 rounded-full px-4"
                                                    onClick={async () => {
                                                        const { confirmBooking } = await import('@/app/admin/actions')
                                                        await confirmBooking(b.id)
                                                        fetchData()
                                                    }}
                                                >
                                                    {t.common.approve}
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    className="rounded-full px-4"
                                                    onClick={async () => {
                                                        const { rejectBooking } = await import('@/app/admin/actions')
                                                        await rejectBooking(b.id)
                                                        fetchData()
                                                    }}
                                                >
                                                    {t.common.reject}
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </Card>
                )}

                <div className="grid gap-6">
                    <h2 className="text-xl font-bold flex items-center gap-2 uppercase tracking-widest">
                        <Calendar className="w-5 h-5 text-primary" />
                        {t.common.myBookings}
                    </h2>

                    {myBookings && myBookings.length > 0 ? (
                        <div className="grid gap-4">
                            {myBookings.map((b) => (
                                <Card key={b.id} className="p-4 bg-card/50 backdrop-blur-sm border-white/10 overflow-hidden relative group hover:border-primary/30 transition-all">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <p className="text-sm text-muted-foreground">
                                                {new Date(b.slots.start_time).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                                            </p>
                                            <p className="text-lg font-black font-mono">
                                                {new Date(b.slots.start_time).toLocaleTimeString(locale === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                        <Badge
                                            variant={
                                                b.status === 'confirmed' ? 'default' :
                                                    b.status === 'pending_approval' ? 'secondary' : 'destructive'
                                            }
                                            className="font-bold underline-offset-4"
                                        >
                                            {b.status === 'confirmed' ? t.common.confirmed :
                                                b.status === 'pending_approval' ? t.common.pending : t.common.rejected}
                                        </Badge>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <Card className="p-12 text-center bg-card/30 border-dashed border-white/10 rounded-3xl">
                            <p className="text-muted-foreground mb-4">{locale === 'ar' ? 'لسة معملتش أي حجوزات.' : 'You don’t have any active bookings yet.'}</p>
                            <Button className="bg-primary text-primary-foreground font-bold rounded-full px-8" onClick={() => router.push('/')}>
                                {t.common.bookNow}
                            </Button>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    )
}
