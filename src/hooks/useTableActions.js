import { useState } from 'react'
import { createBooking, saveBookingTables } from '../api/bookings/bookings'
import { saveTableSettings } from '../api/dashboard/dashboard'
import { withTables, withoutTable, withTempChairs, withMovedTable } from '../utils/assign'
import { toast } from '../store/toastStore'

// everything the owner does with tables that changes data on the server.
// Each one gives back true when it worked (so the popup can close) and false when it did not
// (the reason is shown as a toast, and the popup stays open)
const useTableActions = ({ setLayout, reload }) => {
    const [busy, setBusy] = useState(false)

    const run = async (fn) => {
        setBusy(true)
        try {
            return await fn()
        } finally {
            setBusy(false)
        }
    }

    // the server replaces the separate tables of the booking with this list
    const putTables = async (booking, tables, okMessage) => {
        const res = await run(() => saveBookingTables(booking._id, { tables }))
        if (!res?.status) {
            toast.error(res?.msg || 'Could not save the tables')
            return false
        }
        toast.success(okMessage)
            ; (res.warnings || []).forEach((w) => toast.info(w))
        reload()
        return true
    }

    const assignTo = (booking, tableIds) =>
        putTables(booking, withTables(booking, tableIds), tableIds.length > 1 ? 'Tables assigned' : 'Table assigned')

    const saveTemp = (booking, tableId, chairs) =>
        putTables(booking, withTempChairs(booking, tableId, chairs), 'Temporary chairs saved')

    const freeTable = (booking, tableId) =>
        putTables(booking, withoutTable(booking, tableId), 'Table freed')

    // the temporary chairs of the table move with the party
    const moveTable = (booking, fromId, toId) =>
        putTables(booking, withMovedTable(booking, fromId, toId), 'Party moved')

    // chairs per side and merge rules of one table
    const saveSettings = async (tableId, body) => {
        const res = await run(() => saveTableSettings(tableId, body))
        if (!res?.status) {
            toast.error(res?.msg || 'Could not save the table')
            return false
        }
        setLayout(res.layout)
        toast.success('Table saved')
            ; (res.notices || []).forEach((n) => toast.info(n))
        reload()
        return true
    }

    // // a new booking, then the tables go to it. If the tables are refused the booking still exists,
    // // so this still gives back true (the form closes) and the reason is shown
    // const createWithTables = async (body, tableIds) => {
    //     const result = await run(async () => {
    //         const created = await createBooking(body)
    //         if (!created?.status) return { created }
    //         const put = await saveBookingTables(created.booking._id, { tables: tableIds.map((tableId) => ({ tableId })) })
    //         return { created, put }
    //     })

    //     if (!result.created?.status) {
    //         toast.error(result.created?.msg || 'Could not save the booking')
    //         return false
    //     }
    //     toast.success('Booking created')
    //         ; (result.created.warnings || []).forEach((w) => toast.info(w))
    //     reload()

    //     if (!result.put?.status) {
    //         toast.error(`The booking was made, but its tables could not be assigned: ${result.put?.msg || 'unknown error'}`)
    //         return true
    //     }
    //     ; (result.put.warnings || []).forEach((w) => toast.info(w))
    //     return true
    // }

    // a new booking made together with its tables, in ONE request: when a table is taken at that time the
    // server makes nothing, so no booking is left behind without its table
    const createWithTables = async (body, tableIds) => {
        const res = await run(() => createBooking({ ...body, tableIds }))
        if (!res?.status) {
            toast.error(res?.msg || 'Could not save the booking')
            return false
        }
        toast.success('Booking created')
            ; (res.warnings || []).forEach((w) => toast.info(w))
        reload()
        return true
    }

    return { busy, assignTo, saveTemp, freeTable, moveTable, saveSettings, createWithTables }
}

export default useTableActions