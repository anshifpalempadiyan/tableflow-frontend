import React from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { formatTime } from '../../utils/time'
import { bookingTableLabels } from '../../utils/floor'

// pick the booking that gets the chosen tables, or make a new booking for them
const AssignPopup = ({ title, bookings, nameById, busy = false, onPick, onNew, onClose }) => (
    <Modal
        title={title}
        subtitle="Choose the booking that gets these tables"
        size="md"
        onClose={onClose}
        footer={<Button variant="outline" onClick={onNew} disabled={busy}>New booking for these tables</Button>}
    >
        {bookings.length === 0 ? (
            <p className="rounded-xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-muted-foreground">
                There are no bookings left for this day. Make a new one for these tables.
            </p>
        ) : (
            <div className="flex flex-col gap-2">
                {bookings.map((b) => {
                    const labels = bookingTableLabels(b, nameById)
                    return (
                        <div key={b._id} data-assign={b._id} className="flex flex-row items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2.5 hover:border-primary/40">
                            <div className="flex min-w-0 flex-col">
                                <span className="truncate text-sm font-semibold text-black">{formatTime(b.startAt)} · {b.headName}</span>
                                <span className="truncate text-xs text-muted-foreground">
                                    {b.partySize} people · {labels.length ? labels.join(', ') : 'no tables yet'}
                                </span>
                            </div>
                            <Button size="sm" onClick={() => onPick(b)} disabled={busy}>Assign</Button>
                        </div>
                    )
                })}
            </div>
        )}
    </Modal>
)

export default AssignPopup