import React, { useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Field from '../ui/Field'
import { inputClass } from '../ui/styles'
import { addMinutes, fromInputs, nextQuarterHour, toDateInput, toTimeInput, formatTime, MINUTE } from '../../utils/time'

const QUICK = [60, 90, 120, 150]
const digits = (text) => text.replace(/\D/g, '').length
const validPhone = (text) => /^[0-9+()\-\s]{6,20}$/.test(text) && digits(text) >= 6 && digits(text) <= 15

// create a booking, or edit one. It checks the fields and gives the body to onSubmit
const BookingFormPopup = ({ mode = 'create', booking = null, defaultStart, defaultDuration = 90, busy = false, onSubmit, onClose }) => {
    const start = booking ? new Date(booking.startAt) : nextQuarterHour(defaultStart || new Date())
    const arrived = booking?.status === 'arrived'

    const [f, setF] = useState({
        headName: booking?.headName || '',
        phone: booking?.phone || '',
        partySize: booking ? String(booking.partySize) : '',
        date: toDateInput(start),
        time: toTimeInput(start),
        duration: String(booking?.durationMinutes || defaultDuration),
        notes: booking?.notes || '',
    })
    const [errors, setErrors] = useState({})

    const change = (key, value) => {
        setF((prev) => ({ ...prev, [key]: value }))
        setErrors((prev) => {
            const { [key]: dropped, ...rest } = prev
            return rest
        })
    }
    const on = (key) => (e) => change(key, e.target.value)

    const submit = () => {
        const e = {}
        const name = f.headName.trim()
        if (!name || name.length > 60) e.headName = 'Enter a name, up to 60 characters'
        if (!validPhone(f.phone.trim())) e.phone = 'Phone must have 6 to 15 digits'
        const party = Number(f.partySize)
        if (!Number.isInteger(party) || party < 1 || party > 500) e.partySize = 'From 1 to 500 people'
        const minutes = Number(f.duration)
        if (!Number.isInteger(minutes) || minutes < 15 || minutes > 480) e.duration = 'From 15 to 480 minutes'
        const startAt = fromInputs(f.date, f.time)
        if (!startAt) e.date = 'Choose a date and a time'
        else if (!arrived && startAt.getTime() < Date.now() - 30 * MINUTE) e.date = 'The start cannot be more than 30 minutes in the past'
        if (f.notes.length > 500) e.notes = 'Up to 500 characters'

        setErrors(e)
        if (Object.keys(e).length) return

        const body = { headName: name, phone: f.phone.trim(), partySize: party, durationMinutes: minutes, notes: f.notes.trim() }
        if (!arrived) body.startAt = startAt.toISOString()
        onSubmit(body)
    }

    const startAt = fromInputs(f.date, f.time)
    const minutes = Number(f.duration)
    const until = startAt && Number.isInteger(minutes) && minutes > 0 ? `Until ${formatTime(addMinutes(startAt, minutes))}` : ''

    return (
        <Modal
            title={mode === 'edit' ? 'Edit booking' : 'New booking'}
            subtitle={mode === 'edit' ? booking?.headName : 'Name, phone and number of people are needed'}
            size="lg"
            onClose={onClose}
            footer={
                <>
                    <Button variant="outline" onClick={onClose} disabled={busy}>Cancel</Button>
                    <Button onClick={submit} disabled={busy}>{busy ? 'Saving...' : mode === 'edit' ? 'Save changes' : 'Create booking'}</Button>
                </>
            }
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Head of the group" htmlFor="bk-name" error={errors.headName} className="sm:col-span-2">
                    <input id="bk-name" className={inputClass} value={f.headName} maxLength={60} placeholder="Name" onChange={on('headName')} />
                </Field>

                <Field label="Phone" htmlFor="bk-phone" error={errors.phone}>
                    <input id="bk-phone" className={inputClass} value={f.phone} maxLength={20} placeholder="Phone number" onChange={on('phone')} />
                </Field>
                <Field label="People" htmlFor="bk-party" error={errors.partySize}>
                    <input id="bk-party" className={inputClass} type="number" min="1" max="500" value={f.partySize} onChange={on('partySize')} />
                </Field>

                <Field label="Date" htmlFor="bk-date" error={errors.date}>
                    <input id="bk-date" className={inputClass} type="date" value={f.date} disabled={arrived} onChange={on('date')} />
                </Field>
                <Field label="Time" htmlFor="bk-time" hint={arrived ? 'The start time of a seated booking cannot change.' : undefined}>
                    <input id="bk-time" className={inputClass} type="time" value={f.time} disabled={arrived} onChange={on('time')} />
                </Field>

                <Field label="Stays for (minutes)" htmlFor="bk-duration" error={errors.duration} hint={until} className="sm:col-span-2">
                    <div className="flex flex-row flex-wrap items-center gap-2">
                        <input id="bk-duration" className={`${inputClass} !w-28`} type="number" min="15" max="480" step="5" value={f.duration} onChange={on('duration')} />
                        {QUICK.map((m) => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => change('duration', String(m))}
                                className={`h-8 rounded-full border px-3 text-xs ${Number(f.duration) === m ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 bg-white text-black hover:bg-gray-50'}`}
                            >
                                {m} min
                            </button>
                        ))}
                    </div>
                </Field>

                <Field label="Notes (optional)" htmlFor="bk-notes" error={errors.notes} className="sm:col-span-2">
                    <textarea
                        id="bk-notes"
                        rows={2}
                        maxLength={500}
                        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-black shadow-sm focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/15"
                        value={f.notes}
                        onChange={on('notes')}
                    />
                </Field>
            </div>
        </Modal>
    )
}

export default BookingFormPopup