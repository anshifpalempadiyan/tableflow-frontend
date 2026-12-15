import { useState } from 'react'
import { userLogout } from '../api/auth/auth'
import { createBooking, updateBooking, setBookingStatus } from '../api/bookings/bookings'
import { initDashboard, saveDashboardSettings } from '../api/dashboard/dashboard'
import { browserTimeZone } from '../utils/time'
import { toast } from '../store/toastStore'

const useDashboardActions = ({ layout, setLayout, reload }) => {
    const [busy, setBusy] = useState(false)

    const run = async (fn) => {
        setBusy(true)
        try {
            return await fn()
        } finally {
            setBusy(false)
        }
    }

    const changeStatus = async (booking, status) => {
        const res = await run(() => setBookingStatus(booking._id, status))
        if (!res?.status) {
            toast.error(res?.msg || 'Could not change the booking')
            return false
        }
        toast.success(res.msg)
        reload()
        return true
    }

    // mode "create" or "edit". For an edit, pass the booking
    const saveBooking = async (mode, booking, body) => {
        const res = await run(() => (mode === 'edit' ? updateBooking(booking._id, body) : createBooking(body)))
        if (!res?.status) {
            toast.error(res?.msg || 'Could not save the booking')
            return false
        }
        toast.success(mode === 'edit' ? 'Booking updated' : 'Booking created')
            ; (res.warnings || []).forEach((w) => toast.info(w))
        reload()
        return true
    }

    const saveSettings = async (body) => {
        const res = await run(() => saveDashboardSettings(body))
        if (!res?.status) {
            toast.error(res?.msg || 'Could not save the settings')
            return false
        }
        setLayout((l) => ({ ...l, settings: res.settings }))
        toast.success('Settings saved')
        return true
    }

    // the first visit, or "change the arrangement" later (the server then wants confirm: true)
    const chooseChairs = async (pattern) => {
        const again = Boolean(layout?.dashboardReady)
        const res = await run(() => initDashboard({ pattern, timeZone: browserTimeZone(), ...(again ? { confirm: true } : {}) }))
        if (!res?.status) {
            toast.error(res?.msg || 'Could not save the chair arrangement')
            return false
        }
        setLayout(res.layout)
        toast.success('Chairs arranged')
            ; (res.notices || []).forEach((n) => toast.info(n))
        reload()
        return true
    }

    const logout = async () => {
        await userLogout()
        localStorage.clear()
        window.location.href = '/login'
    }

    return { busy, changeStatus, saveBooking, saveSettings, chooseChairs, logout }
}

export default useDashboardActions