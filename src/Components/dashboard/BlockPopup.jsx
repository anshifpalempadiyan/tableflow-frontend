import React, { useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { cardClass } from '../ui/styles'
import TableSvg from './TableSvg'
import ChairEditor from './ChairEditor'
import { blockGeometry } from '../../utils/floor'
import { blockChairs } from '../../utils/merge'
import { TEMP_PER_TABLE } from '../../utils/assign'
import { SIDES, chairTotal } from '../../utils/chairs'
import { formatTime } from '../../utils/time'

const same = (a, b) => SIDES.every((s) => (a[s] || 0) === (b[s] || 0))

// a merged block: change its temporary chairs and its chairs, take a table out, add a table (when one was
// dropped on it), or unmerge. `tables` are the tables of the block in order, with the new one already inside.
const BlockPopup = ({ block, tables: initialTables, direction, extraTable = null, layout, error = null, busy = false, onSave, onUnmerge, onClose }) => {
    const { booking, view } = block
    const oldIds = block.tableIds
    const wasCustom = !same(view.outer, view.computedOuter)

    const [tables, setTables] = useState(initialTables)
    const [temp, setTemp] = useState({ ...view.tempChairs })
    const [byHand, setByHand] = useState(wasCustom)
    const [custom, setCustom] = useState({ ...view.outer })
    const [askUnmerge, setAskUnmerge] = useState(false)
    const [message, setMessage] = useState(null)

    const ids = tables.map((t) => t.id)
    const tablesChanged = ids.join() !== oldIds.join()
    const baseSeats = tables.reduce((sum, t) => sum + t.seats, 0)
    const maxTemp = TEMP_PER_TABLE * tables.length
    const auto = tablesChanged ? blockChairs(tables, direction, layout.chairPattern) : view.computedOuter
    const outer = byHand ? custom : auto
    const tempTotal = chairTotal(temp)
    const capacity = baseSeats + tempTotal
    const missing = booking.partySize > capacity ? booking.partySize - capacity : 0
    const names = tables.map((t) => t.name)

    // only the two end tables can leave, so what is left is still one unbroken line
    const canRemove = (index) => tables.length > 2 && (index === 0 || index === tables.length - 1)
    const removeAt = (index) => {
        const next = tables.filter((_, i) => i !== index)
        setTables(next)
        setMessage(null)
        if (byHand) setCustom(blockChairs(next, direction, layout.chairPattern))
        if (chairTotal(temp) > TEMP_PER_TABLE * next.length) setTemp({ top: 0, bottom: 0, left: 0, right: 0 })
    }

    const save = () => {
        if (tempTotal > maxTemp) { setMessage(`${tables.length} tables can have at most ${maxTemp} temporary chairs`); return }
        if (byHand && chairTotal(custom) !== baseSeats) { setMessage(`The chairs must add up to ${baseSeats} seats`); return }

        const body = {}
        if (tablesChanged) body.tableIds = ids
        if (!same(temp, view.tempChairs)) body.tempChairs = temp
        if (byHand) {
            if (!wasCustom || tablesChanged || !same(custom, view.outer)) body.arrangement = custom
        } else if (wasCustom) {
            body.arrangement = null
        }

        if (!Object.keys(body).length) { setMessage('Nothing has changed'); return }
        setMessage(null)
        onSave(body)
    }

    return (
        <Modal
            title={names.join(' + ')}
            subtitle={extraTable ? `${extraTable.name} will join this block` : `${tables.length} tables · ${booking.headName}`}
            size="xl"
            onClose={onClose}
            label="Merged tables"
            footer={
                <>
                    {!askUnmerge && <Button variant="dangerOutline" onClick={() => setAskUnmerge(true)} disabled={busy}>Unmerge</Button>}
                    <Button variant="outline" onClick={onClose} disabled={busy}>Close</Button>
                    <Button onClick={save} disabled={busy}>{busy ? 'Saving...' : extraTable ? 'Add the table' : 'Save changes'}</Button>
                </>
            }
        >
            <div className="flex flex-col gap-4">
                {(error || message) && (
                    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error || message}</p>
                )}

                {askUnmerge && (
                    <div className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5">
                        <span className="text-sm text-black">Separate these tables? They stay with {booking.headName}, and the temporary chairs of the block are removed.</span>
                        <div className="flex flex-row gap-2">
                            <Button size="sm" variant="danger" onClick={onUnmerge} disabled={busy}>Yes, unmerge</Button>
                            <Button size="sm" variant="outline" onClick={() => setAskUnmerge(false)}>No</Button>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <div className="flex flex-col gap-3">
                        <div className="h-48 w-full rounded-xl border border-gray-200 bg-gray-50">
                            <TableSvg geometry={blockGeometry(outer, temp, direction, tables.length)} lines={[names.join(' + '), `${capacity} seats`]} kind={block.kind} />
                        </div>
                        <div className={`${cardClass} flex flex-row items-center justify-between gap-3 text-sm`}>
                            <span className="text-black">{baseSeats} seats + {tempTotal} temporary = <b>{capacity}</b></span>
                            <span className={missing ? 'font-medium text-red-600' : 'text-available'}>
                                {missing ? `${booking.partySize} people, needs ${missing} more` : `${booking.partySize} people fit`}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <div className={`${cardClass} flex flex-col gap-0.5`}>
                            <span className="text-sm font-semibold text-black">{booking.headName}</span>
                            <span className="text-xs text-muted-foreground">
                                {formatTime(booking.startAt)} – {formatTime(booking.endAt)} · {booking.partySize} people · {booking.phone}
                            </span>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <span className="text-sm font-medium text-black">Tables in this block</span>
                            <div className="flex flex-row flex-wrap gap-2">
                                {tables.map((t, i) => (
                                    <span key={t.id} className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm text-black">
                                        {t.name}
                                        {canRemove(i) && (
                                            <button type="button" aria-label={`Take ${t.name} out of the block`} onClick={() => removeAt(i)} className="text-black/40 hover:text-red-600">×</button>
                                        )}
                                    </span>
                                ))}
                            </div>
                            <p className="text-xs text-muted-foreground">A table you take out stays with the booking as a separate table. Only the tables at the two ends can be taken out.</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <div className="flex flex-col gap-2">
                        <span className="text-sm font-medium text-black">Temporary chairs <span className="font-normal text-muted-foreground">(only for this booking)</span></span>
                        <ChairEditor value={temp} onChange={setTemp} maxTotal={maxTemp} maxPerSide={maxTemp} baseChairs={outer} summary={{ ok: true, text: `${tempTotal} of ${maxTemp} temporary chairs` }} />
                    </div>

                    <div className="flex flex-col gap-2">
                        <span className="text-sm font-medium text-black">Chairs around the block</span>
                        <label className="flex cursor-pointer items-center gap-2 text-sm text-black">
                            <input type="checkbox" checked={byHand} onChange={(e) => { setByHand(e.target.checked); setCustom(auto); setMessage(null) }} />
                            Arrange them by hand
                        </label>
                        {!byHand ? (
                            <p className={`${cardClass} text-xs text-muted-foreground`}>The chairs on the sides that touch move to the long outer sides, so the block keeps all its {baseSeats} seats.</p>
                        ) : (
                            <>
                                <ChairEditor value={custom} onChange={(v) => { setCustom(v); setMessage(null) }} maxTotal={baseSeats} summary={{ ok: chairTotal(custom) === baseSeats, text: `${chairTotal(custom)} of ${baseSeats} chairs placed` }} />
                                <Button size="sm" variant="outline" onClick={() => setCustom(auto)}>Back to automatic</Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </Modal>
    )
}

export default BlockPopup