import { chairsOfTable } from './chairs'

export const MAX_MERGE_TABLES = 6

// is this selection one straight line of touching, enabled tables that allow this kind of merge?
// gives { ok: true, ordered, direction } or { ok: false, error }
export const checkLine = (tableIds, layout) => {
    if (tableIds.length < 2) return { ok: false, error: 'Select at least 2 tables to merge' }
    if (tableIds.length > MAX_MERGE_TABLES) return { ok: false, error: `A merge can have at most ${MAX_MERGE_TABLES} tables` }

    const byId = new Map(layout.tables.map((t) => [t.id, t]))
    const tables = tableIds.map((id) => byId.get(id)).filter(Boolean)
    const disabled = tables.find((t) => t.disabled)
    if (disabled) return { ok: false, error: `${disabled.name} is disabled` }

    const rows = new Set(tables.map((t) => t.row))
    const columns = new Set(tables.map((t) => t.column))
    let direction
    let ordered
    if (rows.size === 1) {
        direction = 'horizontal'
        ordered = [...tables].sort((a, b) => a.column - b.column)
    } else if (columns.size === 1) {
        direction = 'vertical'
        ordered = [...tables].sort((a, b) => a.row - b.row)
    } else {
        return { ok: false, error: 'Tables must be in one straight line (one row or one column)' }
    }

    for (let i = 0; i < ordered.length; i++) {
        const expected = direction === 'horizontal' ? ordered[0].column + i : ordered[0].row + i
        const actual = direction === 'horizontal' ? ordered[i].column : ordered[i].row
        if (actual !== expected) {
            const gapId = direction === 'horizontal' ? `${ordered[0].row}-${expected}` : `${expected}-${ordered[0].column}`
            const gap = byId.get(gapId)
            const name = gap ? gap.name : gapId
            return { ok: false, error: gap?.disabled ? `${name} is disabled and in the way` : `Tables must touch each other. Add ${name}, which is between them` }
        }
    }

    for (const t of ordered) {
        if (t.mergeRules?.[direction] === false) {
            return { ok: false, error: `${t.name} cannot be merged ${direction === 'horizontal' ? 'side by side' : 'one above the other'}` }
        }
    }

    return { ok: true, ordered, direction }
}

// the chairs on the outside of a merged block. The chairs on the sides that now touch
// move to the long outer sides, so the block keeps all its seats (the same rule as the server)
export const blockChairs = (ordered, direction, pattern) => {
    const chairs = ordered.map((t) => chairsOfTable(t, pattern))
    const last = chairs.length - 1
    const sum = (side) => chairs.reduce((s, c) => s + c[side], 0)

    if (direction === 'horizontal') {
        let moved = 0
        for (let i = 0; i < last; i++) moved += chairs[i].right
        for (let i = 1; i <= last; i++) moved += chairs[i].left
        return { top: sum('top') + Math.ceil(moved / 2), bottom: sum('bottom') + Math.floor(moved / 2), left: chairs[0].left, right: chairs[last].right }
    }

    let moved = 0
    for (let i = 0; i < last; i++) moved += chairs[i].bottom
    for (let i = 1; i <= last; i++) moved += chairs[i].top
    return { top: chairs[0].top, bottom: chairs[last].bottom, left: sum('left') + Math.ceil(moved / 2), right: sum('right') + Math.floor(moved / 2) }
}