
'use server'

import { createClient } from "@/utils/supabase/server"
import { revalidatePath } from "next/cache"

export async function confirmBooking(bookingId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Unauthorized' }

    // Check if user is admin
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'admin') {
        return { error: 'Only admins can confirm bookings' }
    }

    // 1. Get Booking details
    const { data: booking, error: fetchError } = await supabase
        .from('bookings')
        .select('slot_id, type')
        .eq('id', bookingId)
        .single()

    if (fetchError || !booking) {
        return { error: 'Booking not found' }
    }

    // 2. Confirm this booking
    const { error: confirmError } = await supabase
        .from('bookings')
        .update({ status: 'confirmed' })
        .eq('id', bookingId)

    if (confirmError) return { error: confirmError.message }

    // 3. Update Slot Status
    const newSlotStatus = booking.type === 'full' ? 'booked' : 'lobby'
    const { error: slotError } = await supabase
        .from('slots')
        .update({ status: newSlotStatus })
        .eq('id', booking.slot_id)

    if (slotError) return { error: slotError.message }

    // 4. (Optional) Reject others
    await supabase
        .from('bookings')
        .update({ status: 'rejected' })
        .eq('slot_id', booking.slot_id)
        .eq('status', 'pending_approval')
        .neq('id', bookingId)

    revalidatePath('/')
    revalidatePath('/account')
    return { success: true }
}

export async function rejectBooking(bookingId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Unauthorized' }

    // Check if user is admin
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'admin') return { error: 'Only admins can reject bookings' }

    const { error } = await supabase
        .from('bookings')
        .update({ status: 'rejected' })
        .eq('id', bookingId)

    if (error) return { error: error.message }

    revalidatePath('/account')
    return { success: true }
}
