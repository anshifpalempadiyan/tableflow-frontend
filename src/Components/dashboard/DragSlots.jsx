import React from 'react'
import { useDraggable, useDroppable } from '@dnd-kit/core'

const BASE = 'border border-slate-200/80 bg-white/50 p-1.5'
const RING = 'ring-2 ring-inset ring-primary bg-primary/10'

// the squares of the floor when drag and drop is OFF (the print preview) ...
export const PlainCell = ({ cell, style, children }) => (
    <div style={style} className={BASE} data-cell={cell.table.id}>{children}</div>
)
export const PlainBlock = ({ block, style, children }) => (
    <div style={style} className={BASE} data-block={block.mergeId}>{children}</div>
)

// ... and when it is ON: a table can be picked up (draggable) and can be dropped on (droppable)
export const CellSlot = ({ cell, style, draggable, children }) => {
    const id = `cell:${cell.table.id}`
    const drag = useDraggable({ id, disabled: !draggable })
    const drop = useDroppable({ id })
    const ref = (node) => { drag.setNodeRef(node); drop.setNodeRef(node) }

    return (
        <div
            ref={ref}
            style={style}
            className={`${BASE} ${drag.isDragging ? 'opacity-40' : ''} ${drop.isOver && !drag.isDragging ? RING : ''}`}
            data-cell={cell.table.id}
            {...drag.listeners}
            {...drag.attributes}
        >
            {children}
        </div>
    )
}

// a merged block can only be dropped on
export const BlockSlot = ({ block, style, children }) => {
    const drop = useDroppable({ id: `block:${block.key}` })
    return (
        <div ref={drop.setNodeRef} style={style} className={`${BASE} ${drop.isOver ? RING : ''}`} data-block={block.mergeId}>
            {children}
        </div>
    )
}