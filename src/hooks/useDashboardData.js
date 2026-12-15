import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { getFloor } from '../api/floor/floor'
import { getBookings } from '../api/bookings/bookings'
import { addDays, startOfDay } from '../utils/time'
import { toast } from '../store/toastStore'

const REFRESH_MS = 30 * 1000

// phase: 'loading' | 'ready' | 'failed'. No layout, or a setup that is not finished, goes to /setup
const useDashboardData = () => {
    const navigate = useNavigate()

    const [layout, setLayout] = useState(null)
    const [bookings, setBookings] = useState([])
    const [at, setAt] = useState(() => new Date())              // the time shown on the floor
    const [following, setFollowing] = useState(true)            // true: the shown time moves with the clock
    const [now, setNow] = useState(() => new Date())
    const [phase, setPhase] = useState('loading')
    const [attempt, setAttempt] = useState(0)

    const dayKey = startOfDay(at).getTime()
    const dayKeyRef = useRef(dayKey)
    const followingRef = useRef(following)
    useEffect(() => { dayKeyRef.current = dayKey }, [dayKey])
    useEffect(() => { followingRef.current = following }, [following])

    useEffect(() => {
        let cancelled = false
        setPhase('loading')
            ; (async () => {
                const res = await getFloor()
                if (cancelled) return
                if (!res) {
                    setPhase('failed')
                    return
                }
                if (!res.status || !res.data || res.data.setupStep < 3) {
                    navigate('/setup')
                    return
                }
                setLayout(res.data)
                setPhase('ready')
            })()
        return () => { cancelled = true }
    }, [navigate, attempt])

    const loadBookings = useCallback(async (dayStartMs) => {
        const from = new Date(dayStartMs)
        const to = addDays(from, 1)
        const res = await getBookings({ from: from.toISOString(), to: to.toISOString() })
        if (res?.status) {
            setBookings(res.bookings)
        } else if (res) {
            toast.error(res.msg || 'Could not load the bookings')
        }
    }, [])

    // the bookings of the shown day
    useEffect(() => {
        if (phase !== 'ready') return
        loadBookings(dayKey)
    }, [phase, dayKey, loadBookings])

    // every 30 seconds: move the clock and read the bookings again
    useEffect(() => {
        if (phase !== 'ready') return undefined
        const timer = setInterval(() => {
            const t = new Date()
            setNow(t)
            if (followingRef.current) setAt(t)
            loadBookings(dayKeyRef.current)
        }, REFRESH_MS)
        return () => clearInterval(timer)
    }, [phase, loadBookings])

    const reload = useCallback(() => loadBookings(dayKeyRef.current), [loadBookings])
    const retry = useCallback(() => setAttempt((a) => a + 1), [])

    // back to the real time
    const goNow = useCallback(() => {
        const t = new Date()
        setNow(t)
        setAt(t)
        setFollowing(true)
        // another day is read by the effect above. On the same day it has to be read here
        if (startOfDay(t).getTime() === dayKeyRef.current) loadBookings(dayKeyRef.current)
    }, [loadBookings])

    return { phase, retry, layout, setLayout, bookings, at, setAt, following, setFollowing, now, reload, goNow }
}

export default useDashboardData