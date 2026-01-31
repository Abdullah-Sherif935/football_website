
'use server'

import { createClient } from "@/utils/supabase/server"
import { revalidatePath } from "next/cache"

export async function bookSlot(slotId: string, type: 'full' | 'lobby') {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    // 1. Update Slot Status to 'pending_approval' (if not already booked/lobby)
    const { error: slotError } = await supabase
        .from('slots')
        .update({ status: 'pending_approval' })
        .eq('id', slotId)
        .in('status', ['available', 'pending_approval'])

    if (slotError) {
        return { error: 'Slot is already officially booked: ' + slotError.message }
    }

    // 2. Create Booking Record with 'pending_approval' status
    const { error: bookingError } = await supabase
        .from('bookings')
        .insert({
            slot_id: slotId,
            user_id: user.id,
            status: 'pending_approval',
            type: type
        })

    if (bookingError) {
        return { error: 'Failed to create booking request: ' + bookingError.message }
    }

    revalidatePath('/')
    return { success: true }
}

export async function joinLobby(slotId: string, position: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Unauthorized' }

    // Insert into participants
    const { error } = await supabase
        .from('participants')
        .insert({
            slot_id: slotId,
            user_id: user.id,
            position: position,
            status: 'joined'
        })

    if (error) return { error: error.message }

    revalidatePath('/')
    return { success: true }
}
