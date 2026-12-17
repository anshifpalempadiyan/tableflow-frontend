import React, { useMemo, useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Field from '../ui/Field'
import { inputClass, cardClass } from '../ui/styles'
import TableSvg from './TableSvg'
import ChairEditor from './ChairEditor'
import { blockGeometry } from '../../utils/floor'
import { blockChairs } from '../../utils/merge'
import { TEMP_PER_TABLE } from '../../utils/assign'
import { chairTotal, EMPTY_CHAIRS } from '../../utils/chairs'
import { addMinutes, formatTime, fromInputs, nextQuarterHour, toDateInput, toTimeInput, MINUTE } from '../../utils/time'



const digits = (text) => text.replace(/\D/g, '').length
const validPhone = (text) => /^[0-9+()\-\s]{6,20}$/.test(text) && digits(text) >= 6 && digits(text) <= 15

// tables: the tables of the block, in order. bookings: the bookings that can take it.
// error: a message from the server (shown at the top, the popup stays open)
const MergePopup = ({ tables, direction, layout, bookings, error = null, busy = false, defaultBookingId = null, defaultStart, defaultDuration = 90, onSubmit, onClose }) => {
    const names = tables.map((t) => t.name)
    const baseSeats = tables.reduce((sum, t) => sum + t.seats, 0)
    const auto = useMemo(() => blockChairs(tables, direction, layout.chairPattern), [tables, direction, layout.chairPattern])
    const maxTemp = TEMP_PER_TABLE * tables.length

    const [source, setSource] = useState(bookings.length ? 'existing' : 'new')
    const [bookingId, setBookingId] = useState(defaultBookingId || '')
        const [guest, setGuest] = useState(() => {
        const start = nextQuarterHour(defaultStart || new Date())
        return { headName: '', phone: '', partySize: '', date: toDateInput(start), time: toTimeInput(start), duration: String(defaultDuration) }
    })
    const [temp, setTemp] = useState({ ...EMPTY_CHAIRS })
    const [byHand, setByHand] = useState(false)
    const [custom, setCustom] = useState(auto)
    const [errors, setErrors] = useState({})

    const outer = byHand ? custom : auto
    const chosen = bookings.find((b) => b._id === bookingId)
    const party = source === 'existing' ? chosen?.partySize : Number(guest.partySize) || undefined
    const capacity = baseSeats + chairTotal(temp)
    const missing = party && party > capacity ? party - capacity : 0

    const guestChange = (key) => (e) => {
        setGuest((g) => ({ ...g, [key]: e.target.value }))
        setErrors((prev) => ({ ...prev, [key]: undefined }))
    }

    const submit = () => {
        const e = {}
        if (source === 'existing') {
            if (!chosen) e.booking = 'Choose a booking'
        } else {
            if (!guest.headName.trim() || guest.headName.trim().length > 60) e.headName = 'Enter a name'
            if (!validPhone(guest.phone.trim())) e.phone = 'Phone must have 6 to 15 digits'
            const n = Number(guest.partySize)
            if (!Number.isInteger(n) || n < 1 || n > 500) e.partySize = 'From 1 to 500 people'

                        const startAt = fromInputs(guest.date, guest.time)
            if (!startAt) e.date = 'Choose a date and a time'
            else if (startAt.getTime() < Date.now() - 30 * MINUTE) e.date = 'The start cannot be more than 30 minutes in the past'
            const minutes = Number(guest.duration)
            if (!Number.isInteger(minutes) || minutes < 15 || minutes > 480) e.duration = 'From 15 to 480 minutes'
        }
        if (byHand && chairTotal(custom) !== baseSeats) e.arrangement = `The chairs must add up to ${baseSeats} seats`

        setErrors(e)
        if (Object.values(e).some(Boolean)) return

        onSubmit({
            booking: source === 'existing'
                ? { id: chosen._id }
                                : {
                    headName: guest.headName.trim(),
                    phone: guest.phone.trim(),
                    partySize: Number(guest.partySize),
                    startAt: fromInputs(guest.date, guest.time).toISOString(),
                    durationMinutes: Number(guest.duration),
                },
            tempChairs: temp,
            arrangement: byHand ? custom : null,
        })
    }

        const newStart = fromInputs(guest.date, guest.time)
    const newMinutes = Number(guest.duration)
    const until = newStart && Number.isInteger(newMinutes) && newMinutes > 0 ? `Until ${formatTime(addMinutes(newStart, newMinutes))}` : ''

    const segment = (key, text) => (
        <button
            type="button"
            onClick={() => setSource(key)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm transition ${source === key ? 'bg-white font-semibold text-primary shadow-sm' : 'text-muted-foreground hover:text-black'}`}
        >
            {text}
        </button>
    )

    return (
        <Modal
            title={names.join(' + ')}
            subtitle={`${tables.length} tables · ${direction === 'horizontal' ? 'side by side' : 'one above the other'} · ${baseSeats} seats`}
            size="xl"
            onClose={onClose}
            label="Merge tables"
            footer={
                <>
                    <Button variant="outline" onClick={onClose} disabled={busy}>Cancel</Button>
                    <Button onClick={submit} disabled={busy}>{busy ? 'Merging...' : 'Merge tables'}</Button>
                </>
            }
        >
            <div className="flex flex-col gap-4">
                {error && (
                    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
                )}

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <div className="flex flex-col gap-3">
                        <div className="h-48 w-full rounded-xl border border-gray-200 bg-gray-50">
                            <TableSvg
                                geometry={blockGeometry(outer, temp, direction, tables.length)}
                                lines={[names.join(' + '), `${capacity} seats`]}
                                kind="booked"
                            />
                        </div>
                        <div className={`${cardClass} flex flex-row items-center justify-between gap-3 text-sm`}>
                            <span className="text-black">{baseSeats} seats + {chairTotal(temp)} temporary = <b>{capacity}</b></span>
                            {party ? (
                                <span className={missing ? 'font-medium text-red-600' : 'text-available'}>
                                    {missing ? `${party} people, needs ${missing} more` : `${party} people fit`}
                                </span>
                            ) : null}
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-2">
                            <span className="text-sm font-medium text-black">Whose booking is this?</span>
                            <div className="flex flex-row rounded-lg bg-gray-100 p-1">
                                {segment('existing', 'Existing booking')}
                                {segment('new', 'New booking')}
                            </div>

                            {source === 'existing' ? (
                                <div className="flex max-h-40 flex-col gap-1.5 overflow-auto">
                                    {bookings.length === 0 && <p className="text-xs text-muted-foreground">No bookings for this day. Use "New booking".</p>}
                                    {bookings.map((b) => (
                                        <label key={b._id} className={`flex cursor-pointer flex-row items-center gap-3 rounded-lg border px-3 py-2 text-sm ${bookingId === b._id ? 'border-primary bg-primary/5' : 'border-gray-200 bg-white hover:border-primary/40'}`}>
                                            <input type="radio" name="merge-booking" checked={bookingId === b._id} onChange={() => { setBookingId(b._id); setErrors((p) => ({ ...p, booking: undefined })) }} />
                                            <span className="flex min-w-0 flex-col">
                                                <span className="truncate font-medium text-black">{formatTime(b.startAt)} · {b.headName}</span>
                                                <span className="text-xs text-muted-foreground">{b.partySize} people</span>
                                            </span>
                                        </label>
                                    ))}
                                    {errors.booking && <p className="text-xs text-red-600">{errors.booking}</p>}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <Field label="Head of the group" htmlFor="mg-name" error={errors.headName} className="sm:col-span-2">
                                        <input id="mg-name" className={inputClass} value={guest.headName} onChange={guestChange('headName')} placeholder="Name" />
                                    </Field>
                                    <Field label="Phone" htmlFor="mg-phone" error={errors.phone}>
                                        <input id="mg-phone" className={inputClass} value={guest.phone} onChange={guestChange('phone')} placeholder="Phone number" />
                                    </Field>
                                    <Field label="People" htmlFor="mg-party" error={errors.partySize}>
                                        <input id="mg-party" className={inputClass} type="number" min="1" value={guest.partySize} onChange={guestChange('partySize')} />
                                    </Field>
                                                                        <Field label="Date" htmlFor="mg-date" error={errors.date}>
                                        <input id="mg-date" className={inputClass} type="date" value={guest.date} onChange={guestChange('date')} />
                                    </Field>
                                    <Field label="Time" htmlFor="mg-time">
                                        <input id="mg-time" className={inputClass} type="time" value={guest.time} onChange={guestChange('time')} />
                                    </Field>
                                    <Field label="Stays for (minutes)" htmlFor="mg-duration" error={errors.duration} hint={until} className="sm:col-span-2">
                                        <input id="mg-duration" className={inputClass} type="number" min="15" max="480" step="5" value={guest.duration} onChange={guestChange('duration')} />
                                    </Field>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <div className="flex flex-col gap-2">
                        <span className="text-sm font-medium text-black">Temporary chairs <span className="font-normal text-muted-foreground">(only for this booking)</span></span>
                        <ChairEditor
                            value={temp}
                            onChange={setTemp}
                            maxTotal={maxTemp}
                            maxPerSide={maxTemp}
                            baseChairs={outer}
                            summary={{ ok: true, text: `${chairTotal(temp)} of ${maxTemp} temporary chairs` }}
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <span className="text-sm font-medium text-black">Chairs around the block</span>
                        <label className="flex cursor-pointer items-center gap-2 text-sm text-black">
                            <input
                                type="checkbox"
                                checked={byHand}
                                onChange={(e) => { setByHand(e.target.checked); setCustom(auto); setErrors((p) => ({ ...p, arrangement: undefined })) }}
                            />
                            Arrange them by hand
                        </label>
                        {!byHand ? (
                            <p className={`${cardClass} text-xs text-muted-foreground`}>
                                The chairs on the sides that touch move to the long outer sides, so the block keeps all its {baseSeats} seats.
                            </p>
                        ) : (
                            <>
                                <ChairEditor
                                    value={custom}
                                    onChange={(v) => { setCustom(v); setErrors((p) => ({ ...p, arrangement: undefined })) }}
                                    maxTotal={baseSeats}
                                    summary={{ ok: chairTotal(custom) === baseSeats, text: `${chairTotal(custom)} of ${baseSeats} chairs placed` }}
                                />
                                {errors.arrangement && <p className="text-xs text-red-600">{errors.arrangement}</p>}
                                <Button size="sm" variant="outline" onClick={() => setCustom(auto)}>Back to automatic</Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </Modal>
    )
}

export default MergePopup