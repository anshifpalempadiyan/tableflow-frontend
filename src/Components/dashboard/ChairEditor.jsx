import React from 'react'
import TableSvg from './TableSvg'
import { drawGeometry } from '../../utils/floor'
import { SIDES, chairTotal } from '../../utils/chairs'
import { adjustSide } from '../../utils/assign'

const LABEL = { top: 'Top', bottom: 'Bottom', left: 'Left', right: 'Right' }
const round = 'h-7 w-7 flex items-center justify-center rounded-full border border-gray-300 bg-white text-black text-base leading-none hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed'

// + and - buttons for the chairs on each side of a table, with a live picture.
// With baseChairs the picture also shows the table's own chairs (this editor is then for temporary chairs)
const ChairEditor = ({ value, onChange, maxTotal, maxPerSide = 20, baseChairs = null, summary }) => {
    const total = chairTotal(value)
    const geometry = baseChairs ? drawGeometry(baseChairs, value) : drawGeometry(value)

    return (
        <div className="flex flex-col gap-2">
            <div className="h-32 w-full rounded-lg border border-gray-200 bg-gray-50">
                <TableSvg geometry={geometry} lines={[]} kind="free" />
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                {SIDES.map((side) => (
                    <div key={side} className="flex flex-row items-center justify-between gap-2">
                        <span className="text-sm text-black">{LABEL[side]}</span>
                        <div className="flex flex-row items-center gap-1.5">
                            <button
                                type="button"
                                aria-label={`${LABEL[side]} chairs: one less`}
                                disabled={(value[side] || 0) <= 0}
                                onClick={() => onChange(adjustSide(value, side, -1, { maxTotal, maxPerSide }))}
                                className={round}
                            >
                                −
                            </button>
                            <span className="w-5 text-center text-sm font-semibold" data-testid={`chairs-${side}`}>{value[side] || 0}</span>
                            <button
                                type="button"
                                aria-label={`${LABEL[side]} chairs: one more`}
                                disabled={total >= maxTotal || (value[side] || 0) >= maxPerSide}
                                onClick={() => onChange(adjustSide(value, side, 1, { maxTotal, maxPerSide }))}
                                className={round}
                            >
                                +
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {summary && <p className={`text-xs ${summary.ok ? 'text-muted-foreground' : 'text-red-600 font-medium'}`}>{summary.text}</p>}
        </div>
    )
}

export default ChairEditor