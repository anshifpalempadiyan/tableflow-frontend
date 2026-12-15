import React from 'react'
import { formatTime, formatDay, isSameDay } from '../../utils/time'
import { bookingTableLabels, bookingKind } from '../../utils/floor'

const STATUS = {
    booked: { text: 'Booked', chip: 'bg-reserved/15 text-reserved' },
    arrived: { text: 'Seated', chip: 'bg-occupied/20 text-occupied' },
    completed: { text: 'Completed', chip: 'bg-gray-100 text-gray-500' },
    cancelled: { text: 'Cancelled', chip: 'bg-gray-100 text-gray-500' },
}

const btn = 'h-7 px-2.5 rounded-md border text-xs'

const BookingCard = ({ booking, nameById, now, highlighted, onHighlight, onEdit, onStatus }) => {
    const labels = bookingTableLabels(booking, nameById)
    const active = booking.status === 'booked' || booking.status === 'arrived'
    const overstay = bookingKind(booking, now) === 'overstay'
    const seats = booking.capacity || 0
    const missing = booking.partySize - seats
    const status = STATUS[booking.status]

    return (
        <div
            onClick={() => onHighlight(highlighted ? null : booking._id)}
            className={`rounded-xl border bg-white px-3 py-2.5 flex flex-col gap-1.5 cursor-pointer ${highlighted ? 'border-primary ring-2 ring-primary/30' : 'border-gray-200'} ${active ? '' : 'opacity-70'}`}
            data-booking={booking._id}
        >
            <div className="flex flex-row justify-between items-center gap-2">
                <span className="text-sm font-semibold text-black">
                    {formatTime(booking.startAt)} – {formatTime(booking.endAt)}
                </span>
                <span className={`text-[11px] font-medium rounded-full px-2 py-0.5 ${overstay ? 'bg-red-100 text-red-600' : status.chip}`}>
                    {overstay ? 'Over time' : status.text}
                </span>
            </div>

            <div className="text-sm text-black">
                <span className="font-medium">{booking.headName}</span>
                <span className="text-muted-foreground"> · {booking.partySize} people · {booking.phone}</span>
            </div>

            <div className="text-xs text-muted-foreground">
                {labels.length ? `Tables: ${labels.join(', ')}` : 'No tables yet'}
                {labels.length > 0 && missing > 0 && <span className="text-red-600 font-medium"> · needs {missing} more seat{missing > 1 ? 's' : ''}</span>}
            </div>

            {booking.notes && <div className="text-xs text-muted-foreground italic">{booking.notes}</div>}

            {active && (
                <div className="flex flex-row flex-wrap gap-1.5 pt-0.5" onClick={(e) => e.stopPropagation()}>
                    {booking.status === 'booked' && (
                        <button onClick={() => onStatus(booking, 'arrived')} className={`${btn} border-primary bg-primary text-white hover:bg-primary/85`}>Mark seated</button>
                    )}
                    {booking.status === 'arrived' && (
                        <button onClick={() => onStatus(booking, 'completed')} className={`${btn} border-primary bg-primary text-white hover:bg-primary/85`}>Mark completed</button>
                    )}
                    <button onClick={() => onEdit(booking)} className={`${btn} border-gray-200 bg-white text-black hover:bg-gray-50`}>Edit</button>
                    <button onClick={() => onStatus(booking, 'cancelled')} className={`${btn} border-red-200 bg-white text-red-600 hover:bg-red-50`}>Cancel</button>
                </div>
            )}
        </div>
    )
}

const BookingList = ({ bookings, nameById, at, now, highlightId, onHighlight, onEdit, onStatus, showClosed, onToggleClosed, onNew }) => {
    const shown = showClosed ? bookings : bookings.filter((b) => b.status === 'booked' || b.status === 'arrived')

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-row justify-between items-center">
                <div className="flex flex-col">
                    <h5 className="text-lg text-black font-bold">Bookings</h5>
                    <span className="text-xs text-muted-foreground">{isSameDay(at, now) ? 'Today' : formatDay(at)}</span>
                </div>
                <label className="flex items-center gap-1.5 text-xs text-black cursor-pointer">
                    <input type="checkbox" checked={showClosed} onChange={onToggleClosed} />
                    Show finished
                </label>
            </div>

            {shown.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-300 bg-white/60 px-4 py-6 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                    <span>No bookings for this day.</span>
                    <button onClick={onNew} className="h-8 px-3 rounded-lg bg-primary text-white text-xs hover:bg-primary/85">New booking</button>
                </div>
            ) : (
                shown.map((b) => (
                    <BookingCard
                        key={b._id}
                        booking={b}
                        nameById={nameById}
                        now={now}
                        highlighted={highlightId === b._id}
                        onHighlight={onHighlight}
                        onEdit={onEdit}
                        onStatus={onStatus}
                    />
                ))
            )}
        </div>
    )
}

export default BookingList