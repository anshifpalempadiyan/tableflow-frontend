import React from 'react'
import TableSvg from './TableSvg'
import { drawGeometry, blockGeometry } from '../../utils/floor'
import { CellSlot, BlockSlot, PlainCell, PlainBlock } from './DragSlots'


export const BASE_CELL = 132   // pixels of one grid cell at zoom 1

const cellLines = (cell) => {
    const { table, kind, booking } = cell
    if (kind === 'disabled') return [table.name, 'Disabled']
    if (booking) return [table.name, booking.headName, `${booking.partySize} guests`]
    return [table.name, `${table.seats} seats`]
}

// a block that lies down has room for all the table names. A block that stands up is only one cell wide,
// so it shows the guest first (the full names are in the tooltip and in the booking list)
export const blockLines = (block) => {
    const { booking, view, tableNames, direction } = block
    const guests = `${booking.partySize} guests · ${view.capacity} seats`
    return direction === 'vertical'
        ? [booking.headName, `${tableNames.length} tables`, guests]
        : [tableNames.join(' + '), booking.headName, guests]
}

const cellTitle = (cell) => {
    const { table, kind, booking } = cell
    if (kind === 'disabled') return `${table.name}, disabled`
    if (booking) return `${table.name}, ${booking.headName}, ${booking.status}`
    return `${table.name}, free, ${table.seats} seats`
}

// the floor: one square per grid cell. Tables with a booking at the viewed time are coloured,
// and merged tables are drawn as one block that covers their cells
const FloorCanvas = ({ layout, floor, zoom = 1, highlightBookingId = null, selectedIds = null, onCellClick, onBlockClick, dnd = false, canDrag = false }) => {
    const size = Math.round(BASE_CELL * zoom)
    const Cell = dnd ? CellSlot : PlainCell
    const Block = dnd ? BlockSlot : PlainBlock


    return (
        <div
            className="grid gap-0 w-max mx-auto"
            style={{ gridTemplateColumns: `repeat(${layout.columns}, ${size}px)`, gridAutoRows: `${size}px` }}
            data-testid="floor-grid"
        >
            {floor.cells.map((cell) => (
                <Cell
                    key={cell.table.id}
                    cell={cell}
                    draggable={canDrag && cell.kind !== 'disabled'}
                    style={{ gridRow: cell.table.row + 1, gridColumn: cell.table.column + 1 }}
                >
                    <TableSvg
                        geometry={drawGeometry(cell.chairs, cell.tempChairs)}
                        lines={cellLines(cell)}
                        kind={cell.kind}
                        selected={Boolean(selectedIds && selectedIds.has(cell.table.id))}
                        highlighted={Boolean(cell.booking && cell.booking._id === highlightBookingId)}
                        onClick={onCellClick ? () => onCellClick(cell) : undefined}
                        title={cellTitle(cell)}
                    />
                </Cell>
            ))}

            {floor.blocks.map((block) => (
                <Block
                    key={block.key}
                    block={block}
                    style={{
                        gridRow: `${block.row + 1} / span ${block.rowSpan}`,
                        gridColumn: `${block.column + 1} / span ${block.colSpan}`
                    }}
                >
                    <TableSvg
                        geometry={blockGeometry(block.view.outer, block.view.tempChairs, block.direction, block.tableIds.length)}
                        lines={blockLines(block)}
                        kind={block.kind}
                        highlighted={block.booking._id === highlightBookingId}
                        onClick={onBlockClick ? () => onBlockClick(block) : undefined}
                        title={`${block.tableNames.join(' + ')}, ${block.booking.headName}, ${block.booking.status}`}
                    />
                </Block>
            ))}
        </div>
    )
}

export default FloorCanvas