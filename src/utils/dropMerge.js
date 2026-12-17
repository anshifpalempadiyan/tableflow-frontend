import { checkLine } from './merge'

// what happens when a table is dropped on something. Gives back one of
//   { type: 'create', tables, direction, bookingId }          two tables become a new block
//   { type: 'extend', block, extraTable, ordered, direction } the table joins a block
//   { type: 'error', message }
//   null                                                      nothing to do
// ids look like "cell:0-1" (a table) and "block:<key>" (a merged block)
export const decideDrop = (activeId, overId, floor, layout) => {
    if (!activeId || !overId || activeId === overId) return null

    const cells = new Map(floor.cells.map((c) => [`cell:${c.table.id}`, c]))
    const active = cells.get(activeId)
    if (!active) return null

    const error = (message) => ({ type: 'error', message })
    if (active.kind === 'disabled') return error(`${active.table.name} is disabled`)

    if (overId.startsWith('cell:')) {
        const target = cells.get(overId)
        if (!target) return null
        if (target.kind === 'disabled') return error(`${target.table.name} is disabled`)

        const a = active.booking
        const b = target.booking
        if (a && b && a._id !== b._id) return error(`${active.table.name} and ${target.table.name} belong to different bookings`)

        const line = checkLine([active.table.id, target.table.id], layout)
        if (!line.ok) return error(line.error)
        return { type: 'create', tables: line.ordered, direction: line.direction, bookingId: (a || b)?._id || null }
    }

    if (overId.startsWith('block:')) {
        const block = floor.blocks.find((x) => `block:${x.key}` === overId)
        if (!block) return null
        if (active.booking && active.booking._id !== block.booking._id) return error(`${active.table.name} belongs to another booking`)

        const line = checkLine([...block.tableIds, active.table.id], layout)
        if (!line.ok) return error(line.error)
        return { type: 'extend', block, extraTable: active.table, ordered: line.ordered, direction: line.direction }
    }

    return null
}