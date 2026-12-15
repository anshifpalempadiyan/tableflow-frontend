import { EMPTY_CHAIRS, SIDES, chairsOfTable } from './chairs'

// ---------- drawing: how a table and its chairs are laid out (in drawing units, not pixels)
export const CHAIR_R = 7
const CHAIR_GAP = 6
const CHAIR_OFFSET = 4
const END_PAD = 10
export const MIN_TABLE_W = 74
export const MIN_TABLE_H = 52
export const MARGIN = CHAIR_OFFSET + 2 * CHAIR_R
export const CELL_UNITS = MIN_TABLE_W + 2 * MARGIN       // one grid cell is this wide in drawing units

const need = (count) => (count === 0 ? 0 : count * 2 * CHAIR_R + (count - 1) * CHAIR_GAP + 2 * END_PAD)

// the table rectangle grows with the chairs on its longest sides; chairs are spread evenly along each side.
// temporary chairs sit at the end of their side and are marked as temp
export const drawGeometry = (chairs = EMPTY_CHAIRS, temp = EMPTY_CHAIRS, { minW = MIN_TABLE_W, minH = MIN_TABLE_H } = {}) => {
    const count = (side) => (chairs[side] || 0) + (temp[side] || 0)

    const w = Math.max(minW, need(count('top')), need(count('bottom')))
    const h = Math.max(minH, need(count('left')), need(count('right')))

    const items = []
    for (const side of SIDES) {
        const base = chairs[side] || 0
        const total = count(side)
        for (let i = 0; i < total; i++) {
            const t = (i + 0.5) / total
            let cx
            let cy
            if (side === 'top') { cx = MARGIN + w * t; cy = MARGIN - CHAIR_OFFSET - CHAIR_R }
            if (side === 'bottom') { cx = MARGIN + w * t; cy = MARGIN + h + CHAIR_OFFSET + CHAIR_R }
            if (side === 'left') { cx = MARGIN - CHAIR_OFFSET - CHAIR_R; cy = MARGIN + h * t }
            if (side === 'right') { cx = MARGIN + w + CHAIR_OFFSET + CHAIR_R; cy = MARGIN + h * t }
            items.push({ side, cx, cy, r: CHAIR_R, temp: i >= base })
        }
    }

    return { width: w + 2 * MARGIN, height: h + 2 * MARGIN, rect: { x: MARGIN, y: MARGIN, w, h }, chairs: items }
}

// a merged block fills all the cells it covers along its direction
export const blockGeometry = (outer, temp, direction, tableCount) =>
    drawGeometry(outer, temp, {
        minW: direction === 'horizontal' ? tableCount * CELL_UNITS - 2 * MARGIN : MIN_TABLE_W,
        minH: direction === 'vertical' ? tableCount * CELL_UNITS - 2 * MARGIN : MIN_TABLE_H
    })

// ---------- what is happening on the floor at a given time
const ACTIVE = ['booked', 'arrived']

// does this booking hold its tables at time `at`?
// a booked booking holds them from its start to its end. An arrived one until it is completed, even after its planned end
export const isActiveAt = (booking, at, now) => {
    if (!ACTIVE.includes(booking.status)) return false
    const start = new Date(booking.startAt).getTime()
    const plannedEnd = new Date(booking.endAt).getTime()
    const t = new Date(at).getTime()
    if (t < start) return false
    // seated guests keep their tables until they are completed: up to and including "now"
    if (booking.status === 'arrived') return t <= Math.max(plannedEnd, new Date(now).getTime())
    return t < plannedEnd
}

// 'booked', 'arrived', or 'overstay' (arrived and past the planned end)
export const bookingKind = (booking, now) => {
    if (booking.status === 'arrived') {
        return new Date(booking.endAt).getTime() < new Date(now).getTime() ? 'overstay' : 'arrived'
    }
    return 'booked'
}

// everything the floor needs to draw: single tables (cells) and merged blocks
export const buildFloorState = (layout, bookings, at, now) => {
    const tableById = new Map(layout.tables.map((t) => [t.id, t]))
    const separate = new Map()
    const hidden = new Set()
    const blocks = []

    for (const booking of bookings.filter((b) => isActiveAt(b, at, now))) {
        const kind = bookingKind(booking, now)

        for (const t of booking.tables || []) {
            if (!separate.has(t.tableId)) separate.set(t.tableId, { booking, kind, tempChairs: t.tempChairs || EMPTY_CHAIRS })
        }

        for (const merge of booking.merges || []) {
            const tables = merge.tableIds.map((id) => tableById.get(id)).filter(Boolean)
            if (tables.length < 2 || !merge.view) continue
            if (merge.tableIds.some((id) => hidden.has(id))) continue

            tables.forEach((t) => hidden.add(t.id))
            blocks.push({
                key: `${booking._id}:${merge.id}`,
                mergeId: merge.id,
                booking,
                kind,
                view: merge.view,
                tableIds: merge.tableIds,
                tableNames: tables.map((t) => t.name),
                direction: merge.direction,
                row: Math.min(...tables.map((t) => t.row)),
                column: Math.min(...tables.map((t) => t.column)),
                rowSpan: merge.direction === 'vertical' ? tables.length : 1,
                colSpan: merge.direction === 'horizontal' ? tables.length : 1
            })
        }
    }

    const cells = layout.tables
        .filter((t) => !hidden.has(t.id))
        .map((table) => {
            const use = separate.get(table.id)
            return {
                table,
                kind: table.disabled ? 'disabled' : use ? use.kind : 'free',
                booking: use ? use.booking : null,
                tempChairs: use ? use.tempChairs : EMPTY_CHAIRS,
                chairs: chairsOfTable(table, layout.chairPattern)
            }
        })

    return { cells, blocks }
}

// the tables of a booking as text: merged blocks first ("Table-1 + Table-2"), then separate tables
export const bookingTableLabels = (booking, nameById) => {
    const labels = []
    for (const m of booking.merges || []) labels.push(m.tableIds.map((id) => nameById.get(id) || id).join(' + '))
    for (const t of booking.tables || []) labels.push(nameById.get(t.tableId) || t.tableId)
    return labels
}

// text that fits a width (in drawing units) at a font size, with ... when it is too long
export const fitText = (text, widthUnits, fontSize = 12) => {
    const max = Math.max(3, Math.floor(widthUnits / (fontSize * 0.58)))
    return text.length > max ? `${text.slice(0, max - 1)}…` : text
}