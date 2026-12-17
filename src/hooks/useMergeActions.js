import { useState } from 'react'
import { createBooking, createMerge, updateMerge, deleteMerge } from '../api/bookings/bookings'
import { toast } from '../store/toastStore'

// everything that merges, changes or unmerges tables on the server.
// Each one gives back true when the popup can close. When it did not work the reason is in `error`
// (shown inside the popup, which stays open)
const useMergeActions = ({ reload }) => {
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState(null)

    const run = async (fn) => {
        setBusy(true)
        try {
            return await fn()
        } finally {
            setBusy(false)
        }
    }

    // form = what the merge popup gave: { booking: { id } or { headName, phone, partySize }, tempChairs, arrangement }
    // newBooking = { startAt, durationMinutes } for a booking that is made together with the merge
    const create = async ({ tableIds, form, newBooking }) => {
        setError(null)
        const out = await run(async () => {
            let bookingId = form.booking.id
            let made = false

            if (!bookingId) {
                const created = await createBooking({ ...form.booking, ...newBooking })
                if (!created?.status) return { message: created?.msg || 'Could not make the booking' }
                bookingId = created.booking._id
                made = true
            }

            const res = await createMerge(bookingId, { tableIds, tempChairs: form.tempChairs, arrangement: form.arrangement })
            return { res, made }
        })

        if (out.message) {
            setError(out.message)
            return false
        }
        if (!out.res?.status) {
            const message = out.res?.msg || 'Could not merge the tables'
            if (out.made) {
                // the booking exists now. Closing avoids making a second one
                toast.error(`The booking was made, but the tables could not be merged: ${message}`)
                reload()
                return true
            }
            setError(message)
            return false
        }

        toast.success('Tables merged')
            ; (out.res.warnings || []).forEach((w) => toast.info(w))
        reload()
        return true
    }

    // body has only what changed: tableIds, tempChairs, arrangement (an object, or null for "automatic")
    const update = async (block, body) => {
        setError(null)
        const res = await run(() => updateMerge(block.booking._id, block.mergeId, body))
        if (!res?.status) {
            setError(res?.msg || 'Could not change the merge')
            return false
        }
        toast.success('Merge updated')
            ; (res.warnings || []).forEach((w) => toast.info(w))
        reload()
        return true
    }

    const remove = async (block) => {
        setError(null)
        const res = await run(() => deleteMerge(block.booking._id, block.mergeId))
        if (!res?.status) {
            setError(res?.msg || 'Could not unmerge the tables')
            return false
        }
        toast.success('Tables unmerged')
        reload()
        return true
    }

    return { busy, error, clearError: () => setError(null), create, update, remove }
}

export default useMergeActions