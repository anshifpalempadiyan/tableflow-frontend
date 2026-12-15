import { chairTotal, EMPTY_CHAIRS } from './chairs'

export const TEMP_PER_TABLE = 4

const copyChairs = (c) => ({ top: c?.top || 0, bottom: c?.bottom || 0, left: c?.left || 0, right: c?.right || 0 })

// the separate tables of a booking, as the server wants them back: [{ tableId, tempChairs }]
export const separateTables = (booking) =>
    (booking.tables || []).map((t) => ({ tableId: t.tableId, tempChairs: copyChairs(t.tempChairs) }))

// every table a booking holds: separate tables and tables inside its merges
export const heldTableIds = (booking) => {
    const ids = new Set()
    for (const t of booking.tables || []) ids.add(t.tableId)
    for (const m of booking.merges || []) (m.tableIds || []).forEach((id) => ids.add(id))
    return ids
}

// the new list of separate tables after each action. The server replaces the old list with it
export const withTables = (booking, tableIds) => {
    const list = separateTables(booking)
    const have = new Set(list.map((t) => t.tableId))
    for (const id of tableIds) {
        if (!have.has(id)) {
            list.push({ tableId: id, tempChairs: { ...EMPTY_CHAIRS } })
            have.add(id)
        }
    }
    return list
}
export const withoutTable = (booking, tableId) => separateTables(booking).filter((t) => t.tableId !== tableId)
export const withTempChairs = (booking, tableId, tempChairs) =>
    separateTables(booking).map((t) => (t.tableId === tableId ? { ...t, tempChairs: copyChairs(tempChairs) } : t))
// the party moves to another table and keeps its temporary chairs
export const withMovedTable = (booking, fromId, toId) =>
    separateTables(booking).map((t) => (t.tableId === fromId ? { ...t, tableId: toId } : t))

// one chair more or less on one side. Gives back the same object when that is not allowed
export const adjustSide = (chairs, side, delta, { maxTotal, maxPerSide = 20 }) => {
    const next = (chairs[side] || 0) + delta
    if (next < 0 || next > maxPerSide) return chairs
    if (delta > 0 && chairTotal(chairs) + delta > maxTotal) return chairs
    return { ...copyChairs(chairs), [side]: next }
}

// bookings that can still take tables, by start time
export const offerBookings = (bookings) =>
    bookings
        .filter((b) => b.status === 'booked' || b.status === 'arrived')
        .sort((a, b) => new Date(a.startAt) - new Date(b.startAt))