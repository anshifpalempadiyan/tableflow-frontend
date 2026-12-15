import React from 'react'

const items = [
    { label: 'Free', box: 'bg-white border-available' },
    { label: 'Booked', box: 'bg-reserved/15 border-reserved' },
    { label: 'Seated', box: 'bg-occupied/20 border-occupied' },
    { label: 'Over time', box: 'bg-red-100 border-red-500' },
    { label: 'Disabled', box: 'bg-disabled/30 border-disabled border-dashed' },
]

const FloorLegend = () => (
    <div className="flex flex-row flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {items.map((i) => (
            <span key={i.label} className="flex items-center gap-1.5">
                <span className={`inline-block h-3 w-4 rounded border-2 ${i.box}`} />
                {i.label}
            </span>
        ))}
        <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-full border-2 border-dashed border-amber-500 bg-amber-200" />
            Temporary chair
        </span>
    </div>
)

export default FloorLegend