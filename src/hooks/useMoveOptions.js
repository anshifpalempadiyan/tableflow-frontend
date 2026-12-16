import { useEffect, useRef, useState } from 'react'
import { getFreeTables } from '../api/dashboard/dashboard'
import { heldTableIds } from '../utils/assign'
import { toast } from '../store/toastStore'

// gives back null while loading (or when there is no booking), otherwise [{ id, name }]
const useMoveOptions = (booking, nameById) => {
    const [options, setOptions] = useState(null)

    const bookingRef = useRef(booking)
    bookingRef.current = booking
    const namesRef = useRef(nameById)
    namesRef.current = nameById
    const bookingId = booking ? booking._id : null

    useEffect(() => {
        setOptions(null)
        const b = bookingRef.current
        if (!b) return undefined

        let cancelled = false
            ; (async () => {
                const res = await getFreeTables({
                    startAt: new Date(b.startAt).toISOString(),
                    durationMinutes: b.durationMinutes,
                    excludeBookingId: b._id,
                })
                if (cancelled) return
                if (!res?.status) {
                    toast.error(res?.msg || 'Could not look for free tables')
                    setOptions([])
                    return
                }
                const held = heldTableIds(b)
                setOptions(
                    res.free
                        .filter((id) => !held.has(id))
                        .map((id) => ({ id, name: namesRef.current.get(id) || id }))
                )
            })()
        return () => { cancelled = true }
    }, [bookingId])

    return options
}

export default useMoveOptions