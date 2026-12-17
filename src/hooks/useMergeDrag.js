import { useState } from 'react'
import { MouseSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core'
import { decideDrop } from '../utils/dropMerge'
import { toast } from '../store/toastStore'

// drag a table onto another table or onto a merged block.
// A mouse starts a drag after 8 pixels; a finger after pressing for a quarter of a second, so scrolling still works
const useMergeDrag = ({ layout, floor, enabled, onCreate, onExtend }) => {
    const sensors = useSensors(
        useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 6 } })
    )
    const [activeCell, setActiveCell] = useState(null)

    const onDragStart = (event) => {
        const id = String(event.active.id)
        setActiveCell(floor ? floor.cells.find((c) => `cell:${c.table.id}` === id) || null : null)
    }

    const stop = () => setActiveCell(null)

    const onDragEnd = (event) => {
        stop()
        if (!event.over || !floor || !layout) return
        const decision = decideDrop(String(event.active.id), String(event.over.id), floor, layout)
        if (!decision) return
        if (decision.type === 'error') toast.error(decision.message)
        else if (decision.type === 'create') onCreate(decision)
        else if (decision.type === 'extend') onExtend(decision)
    }

    return { sensors, activeCell, canDrag: enabled, onDragStart, onDragEnd, onDragCancel: stop }
}

export default useMergeDrag