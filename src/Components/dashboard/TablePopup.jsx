import React, { useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import ChairEditor from './ChairEditor'
import { SIDES, chairTotal, chairsOfTable, spreadChairs } from '../../utils/chairs'
import { TEMP_PER_TABLE } from '../../utils/assign'
import { formatTime } from '../../utils/time'
import { cardClass } from '../ui/styles'

const STATUS = {
    free: ['Free', 'bg-available/15 text-available'],
    booked: ['Booked', 'bg-reserved/15 text-reserved'],
    arrived: ['Seated', 'bg-occupied/20 text-occupied'],
    overstay: ['Over time', 'bg-red-100 text-red-600'],
    disabled: ['Disabled', 'bg-disabled/30 text-slate-600'],
}

// one table: give it to a booking, or (when it has one) change the temporary chairs, move the party, free the table.
// The second tab changes the table's own chairs and its merge rules.
// moveOptions: null while loading, otherwise [{ id, name }]
const TablePopup = ({ cell, layout, moveOptions = null, busy = false, onClose, onAssign, onNewBooking, onSaveTemp, onFree, onMove, onSaveSettings }) => {
    const { table, booking, kind } = cell
    const pattern = layout.chairPattern

    const [tab, setTab] = useState('booking')
    const [tempDraft, setTempDraft] = useState({ ...cell.tempChairs })
    const [baseDraft, setBaseDraft] = useState(() => chairsOfTable(table, pattern))
    const [rules, setRules] = useState({
        horizontal: table.mergeRules?.horizontal !== false,
        vertical: table.mergeRules?.vertical !== false,
    })
    const [moveTo, setMoveTo] = useState('')
    const [askFree, setAskFree] = useState(false)
    const [error, setError] = useState(null)

    const tempTotal = chairTotal(tempDraft)
    const tempChanged = SIDES.some((s) => (tempDraft[s] || 0) !== (cell.tempChairs[s] || 0))

    const currentBase = chairsOfTable(table, pattern)
    const baseChanged = SIDES.some((s) => baseDraft[s] !== currentBase[s])
    const rulesChanged = rules.horizontal !== (table.mergeRules?.horizontal !== false) || rules.vertical !== (table.mergeRules?.vertical !== false)
    const baseTotal = chairTotal(baseDraft)

    const saveSettings = () => {
        if (baseChanged && baseTotal !== table.seats) {
            setError(`The chairs must add up to ${table.seats} seats`)
            return
        }
        const body = {}
        if (baseChanged) body.chairs = baseDraft
        if (rulesChanged) body.mergeRules = rules
        if (!Object.keys(body).length) {
            setError('Nothing has changed')
            return
        }
        setError(null)
        onSaveSettings(table.id, body)
    }

    const [statusText, statusClass] = STATUS[kind]
    const tabButton = (key, text) => (
        <button
            type="button"
            onClick={() => { setTab(key); setError(null) }}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm transition ${tab === key ? 'bg-white font-semibold text-primary shadow-sm' : 'text-muted-foreground hover:text-black'}`}
        >
            {text}
        </button>
    )

    return (
        <Modal title={table.name} subtitle={`${table.seats} seats`} size="md" onClose={onClose} label={`${table.name} options`}>
            <div className="flex flex-col gap-4">
                <div className="flex flex-row items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass}`}>{statusText}</span>
                    <div className="flex w-56 flex-row rounded-lg bg-gray-100 p-1">
                        {tabButton('booking', 'Booking')}
                        {tabButton('settings', 'Table settings')}
                    </div>
                </div>

                {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}

                {tab === 'booking' && (
                    <div className="flex flex-col gap-4">
                        {kind === 'disabled' && (
                            <p className={`${cardClass} text-sm text-muted-foreground`}>
                                This table is disabled, so it cannot take bookings. It can be enabled when the layout is edited.
                            </p>
                        )}

                        {kind === 'free' && (
                            <div className="flex flex-col gap-2">
                                <p className="text-sm text-muted-foreground">This table is free at the time shown on the floor.</p>
                                <Button onClick={onAssign} disabled={busy}>Assign to a booking</Button>
                                <Button variant="outline" onClick={onNewBooking} disabled={busy}>New booking for this table</Button>
                            </div>
                        )}

                        {booking && (
                            <>
                                <div className={`${cardClass} flex flex-col gap-0.5`}>
                                    <span className="text-sm font-semibold text-black">{booking.headName}</span>
                                    <span className="text-xs text-muted-foreground">
                                        {formatTime(booking.startAt)} – {formatTime(booking.endAt)} · {booking.partySize} people · {booking.phone}
                                    </span>
                                    <span className="text-xs text-muted-foreground">Seats for this booking: {booking.capacity}</span>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <span className="text-sm font-medium text-black">Temporary chairs <span className="font-normal text-muted-foreground">(only for this booking)</span></span>
                                    <ChairEditor
                                        value={tempDraft}
                                        onChange={setTempDraft}
                                        maxTotal={TEMP_PER_TABLE}
                                        maxPerSide={TEMP_PER_TABLE}
                                        baseChairs={cell.chairs}
                                        summary={{ ok: true, text: `${tempTotal} of ${TEMP_PER_TABLE} temporary chairs` }}
                                    />
                                    <Button onClick={() => onSaveTemp(booking, table.id, tempDraft)} disabled={busy || !tempChanged}>Save temporary chairs</Button>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="move-to" className="text-sm font-medium text-black">Move the party to another table</label>
                                    <div className="flex flex-row gap-2">
                                        <select
                                            id="move-to"
                                            value={moveTo}
                                            onChange={(e) => setMoveTo(e.target.value)}
                                            disabled={moveOptions === null}
                                            className="h-10 flex-1 rounded-lg border border-gray-200 bg-white px-2 text-sm text-black focus:border-primary/60 focus:outline-none"
                                        >
                                            <option value="">{moveOptions === null ? 'Looking for free tables...' : moveOptions.length ? 'Choose a table' : 'No free table'}</option>
                                            {(moveOptions || []).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                                        </select>
                                        <Button onClick={() => onMove(booking, table.id, moveTo)} disabled={busy || !moveTo}>Move</Button>
                                    </div>
                                </div>

                                {!askFree ? (
                                    <Button variant="dangerOutline" onClick={() => setAskFree(true)} disabled={busy}>Free this table</Button>
                                ) : (
                                    <div className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5">
                                        <span className="text-sm text-black">Take {table.name} away from {booking.headName}?</span>
                                        <div className="flex flex-row gap-2">
                                            <Button size="sm" variant="danger" onClick={() => onFree(booking, table.id)} disabled={busy}>Yes, free it</Button>
                                            <Button size="sm" variant="outline" onClick={() => setAskFree(false)}>No</Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}

                {tab === 'settings' && (
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-2">
                            <span className="text-sm font-medium text-black">Chairs around the table</span>
                            <ChairEditor
                                value={baseDraft}
                                onChange={setBaseDraft}
                                maxTotal={table.seats}
                                summary={{ ok: baseTotal === table.seats, text: `${baseTotal} of ${table.seats} chairs placed` }}
                            />
                            <Button size="sm" variant="outline" onClick={() => setBaseDraft(spreadChairs(table.seats, pattern || 'horizontal'))}>
                                Back to the usual arrangement
                            </Button>
                        </div>

                        <div className={`${cardClass} flex flex-col gap-2`}>
                            <span className="text-sm font-medium text-black">Merging with other tables</span>
                            <label className="flex cursor-pointer items-center gap-2 text-sm text-black">
                                <input type="checkbox" checked={rules.horizontal} onChange={(e) => setRules({ ...rules, horizontal: e.target.checked })} />
                                Can be merged side by side (left or right)
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 text-sm text-black">
                                <input type="checkbox" checked={rules.vertical} onChange={(e) => setRules({ ...rules, vertical: e.target.checked })} />
                                Can be merged one above the other
                            </label>
                            <Button size="sm" variant="outline" onClick={() => setRules({ horizontal: false, vertical: false })}>Never merge this table</Button>
                        </div>

                        <Button onClick={saveSettings} disabled={busy}>Save table settings</Button>
                    </div>
                )}
            </div>
        </Modal>
    )
}

export default TablePopup