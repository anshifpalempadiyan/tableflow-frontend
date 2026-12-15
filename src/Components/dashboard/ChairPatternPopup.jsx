import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import TableSvg from './TableSvg'
import { drawGeometry } from '../../utils/floor'
import { spreadChairs } from '../../utils/chairs'

const OPTIONS = [
    { value: 'horizontal', title: 'Horizontal', text: 'Chairs on the two long sides, top and bottom.' },
    { value: 'vertical', title: 'Vertical', text: 'Chairs on the two short sides, left and right.' },
    { value: 'around', title: 'All 4 sides', text: 'Chairs on every side, with one at each end.' },
]
const SAMPLE_SEATS = 6

const ChairPatternPopup = ({ onChoose, busy = false, onClose }) => {
    const [pattern, setPattern] = useState(null)

    return (
        <Modal
            title="How are the chairs arranged around your tables?"
            onClose={onClose}
            subtitle={onClose ? 'This replaces the chairs of every table, including any you changed by hand.' : 'This sets the chairs on every table now. You can change each table on its own later.'}
            size="lg"
            footer={
                <Button size="lg" disabled={!pattern || busy} onClick={() => onChoose(pattern)}>
                    {busy ? 'Saving...' : 'Continue'}
                </Button>
            }
        >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {OPTIONS.map((o) => {
                    const active = pattern === o.value
                    return (
                        <button
                            key={o.value}
                            type="button"
                            onClick={() => setPattern(o.value)}
                            aria-pressed={active}
                            className={`relative flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition ${active ? 'border-primary bg-primary/5 shadow-sm' : 'border-gray-200 bg-white hover:border-primary/40'}`}
                        >
                            {active && <Icon icon="fluent:checkmark-circle-24-filled" className="absolute right-2 top-2 h-5 w-5 text-primary" />}
                            <div className="h-28 w-full">
                                <TableSvg geometry={drawGeometry(spreadChairs(SAMPLE_SEATS, o.value))} lines={['Table', `${SAMPLE_SEATS} seats`]} kind="free" />
                            </div>
                            <span className="text-sm font-semibold text-black">{o.title}</span>
                            <span className="text-center text-xs text-muted-foreground">{o.text}</span>
                        </button>
                    )
                })}
            </div>
        </Modal>
    )
}

export default ChairPatternPopup