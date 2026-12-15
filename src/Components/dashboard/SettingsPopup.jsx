import React, { useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Field from '../ui/Field'
import { inputClass, cardClass } from '../ui/styles'

const Chips = ({ values, current, unit, onPick }) => (
    <div className="flex flex-row flex-wrap gap-2">
        {values.map((v) => (
            <button
                key={v}
                type="button"
                onClick={() => onPick(String(v))}
                className={`h-8 rounded-full border px-3 text-xs ${Number(current) === v ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 bg-white text-black hover:bg-gray-50'}`}
            >
                {v} {unit}
            </button>
        ))}
    </div>
)

const SettingsPopup = ({ settings, busy = false, onSave, onChangeChairs, onClose }) => {
    const [minutes, setMinutes] = useState(String(settings.avgServingMinutes))
    const [gap, setGap] = useState(String(settings.bufferMinutes))
    const [errors, setErrors] = useState({})

    const save = () => {
        const e = {}
        const m = Number(minutes)
        const g = Number(gap)
        if (!Number.isInteger(m) || m < 15 || m > 480) e.minutes = 'From 15 to 480 minutes'
        if (!Number.isInteger(g) || g < 0 || g > 120) e.gap = 'From 0 to 120 minutes'
        setErrors(e)
        if (Object.keys(e).length) return
        onSave({ avgServingMinutes: m, bufferMinutes: g })
    }

    return (
        <Modal
            title="Settings"
            subtitle="Used for every new booking"
            size="md"
            onClose={onClose}
            footer={
                <>
                    <Button variant="outline" onClick={onClose} disabled={busy}>Cancel</Button>
                    <Button onClick={save} disabled={busy}>{busy ? 'Saving...' : 'Save settings'}</Button>
                </>
            }
        >
            <div className="flex flex-col gap-5">
                <Field label="How long a party usually stays (minutes)" htmlFor="st-minutes" error={errors.minutes}>
                    <input id="st-minutes" className={inputClass} type="number" min="15" max="480" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
                    <Chips values={[60, 90, 120, 150, 180]} current={minutes} unit="min" onPick={setMinutes} />
                </Field>

                <Field label="Gap between two bookings on a table (minutes)" htmlFor="st-gap" error={errors.gap} hint="Time to clean and set the table again.">
                    <input id="st-gap" className={inputClass} type="number" min="0" max="120" value={gap} onChange={(e) => setGap(e.target.value)} />
                    <Chips values={[0, 5, 10, 15, 30]} current={gap} unit="min" onPick={setGap} />
                </Field>

                <div className={`${cardClass} flex flex-col gap-2`}>
                    <span className="text-sm font-medium text-black">Chair arrangement</span>
                    <p className="text-xs text-muted-foreground">Horizontal, vertical or all 4 sides. Changing it resets the chairs of every table.</p>
                    <Button size="sm" variant="outline" onClick={onChangeChairs}>Change the arrangement for all tables</Button>
                </div>
            </div>
        </Modal>
    )
}

export default SettingsPopup