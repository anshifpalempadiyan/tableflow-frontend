import React, { useMemo, useState } from 'react'
import DashboardTopBar from '../Components/dashboard/DashboardTopBar'
import FloorCanvas from '../Components/dashboard/FloorCanvas'
import FloorLegend from '../Components/dashboard/FloorLegend'
import BookingList from '../Components/dashboard/BookingList'
import SelectionBar from '../Components/dashboard/SelectionBar'
import BookingFormPopup from '../Components/dashboard/BookingFormPopup'
import ConfirmPopup from '../Components/dashboard/ConfirmPopup'
import ChairPatternPopup from '../Components/dashboard/ChairPatternPopup'
import TablePopup from '../Components/dashboard/TablePopup'
import AssignPopup from '../Components/dashboard/AssignPopup'
import MergePopup from '../Components/dashboard/MergePopup'
import SettingsPopup from '../Components/dashboard/SettingsPopup'
import PrintView from '../Components/dashboard/PrintView'
import { buildFloorState } from '../utils/floor'
import { checkLine } from '../utils/merge'
import { offerBookings } from '../utils/assign'
import { addDays, formatDay, fromInputs, toDateInput, toTimeInput } from '../utils/time'
import { makeDemo } from '../data/demoData'
import { toast } from '../store/toastStore'


const CHIPS = [
    { key: 'free', label: 'free', cls: 'bg-available/15 text-available' },
    { key: 'booked', label: 'booked', cls: 'bg-reserved/15 text-reserved' },
    { key: 'seated', label: 'seated', cls: 'bg-occupied/20 text-occupied' },
    { key: 'disabled', label: 'disabled', cls: 'bg-disabled/30 text-slate-600' },
]

const CONFIRM = {
    completed: { title: 'Finish this booking?', message: 'The guests have left. Its tables become free for other bookings.', button: 'Yes, completed', danger: false },
    cancelled: { title: 'Cancel this booking?', message: 'Its tables become free for other bookings. This cannot be undone.', button: 'Yes, cancel it', danger: true },
}

const saved = (what) => toast.success(`${what} (design preview: nothing was saved)`)




const noop = () => {}

// DESIGN STEP: this page runs on sample data (src/data/demoData.js). Nothing here talks to the server yet.
// DESIGN STEP: this page runs on sample data (src/data/demoData.js). Nothing here talks to the server yet.
const Dashboard = () => {
    const demo = useMemo(() => makeDemo(), [])
    const now = useMemo(() => new Date(), [])

    const [at, setAt] = useState(() => new Date())
    const [following, setFollowing] = useState(true)
    const [zoom, setZoom] = useState(1)
    const [highlightId, setHighlightId] = useState(null)
    const [showClosed, setShowClosed] = useState(false)
    const [selectMode, setSelectMode] = useState(false)
    const [selected, setSelected] = useState(() => new Set())

    // popups
    const [tableId, setTableId] = useState(null)
    const [bookingForm, setBookingForm] = useState(null)      // { mode, booking }
    const [confirm, setConfirm] = useState(null)              // { booking, status }
    const [assignIds, setAssignIds] = useState(null)
    const [mergeInfo, setMergeInfo] = useState(null)          // { tables, direction }
    const [mergeError, setMergeError] = useState(null)
    const [mergeTries, setMergeTries] = useState(0)
    const [showFirst, setShowFirst] = useState(false)
    const [showSettings, setShowSettings] = useState(false)
    const [showPrint, setShowPrint] = useState(false)

    const floor = useMemo(() => buildFloorState(demo.layout, demo.bookings, at, now), [demo, at, now])
    const nameById = useMemo(() => new Map(demo.layout.tables.map((t) => [t.id, t.name])), [demo])
    const offered = useMemo(() => offerBookings(demo.bookings), [demo])

    const counts = useMemo(() => {
        const c = { free: 0, booked: 0, seated: 0, disabled: 0 }
        floor.cells.forEach((cell) => {
            if (cell.kind === 'free') c.free += 1
            else if (cell.kind === 'booked') c.booked += 1
            else if (cell.kind === 'disabled') c.disabled += 1
            else c.seated += 1
        })
        floor.blocks.forEach((b) => {
            if (b.kind === 'booked') c.booked += b.tableIds.length
            else c.seated += b.tableIds.length
        })
        return c
    }, [floor])

    const tableCell = tableId ? floor.cells.find((c) => c.table.id === tableId) : null
    const moveOptions = tableCell
        ? floor.cells.filter((c) => c.kind === 'free' && c.table.id !== tableId).map((c) => ({ id: c.table.id, name: c.table.name }))
        : null

    const changeDate = (text) => {
        const d = fromInputs(text, toTimeInput(at))
        if (d) { setAt(d); setFollowing(false) }
    }
    const changeTime = (text) => {
        const d = fromInputs(toDateInput(at), text)
        if (d) { setAt(d); setFollowing(false) }
    }
    const moveDay = (days) => { setAt(addDays(at, days)); setFollowing(false) }
    const goNow = () => { setAt(new Date()); setFollowing(true) }
    const zoomBy = (step) => setZoom((z) => Math.min(1.5, Math.max(0.5, Math.round((z + step) * 10) / 10)))

    const toggleSelect = () => {
        setSelectMode((v) => !v)
        setSelected(new Set())
    }

    const clickCell = (cell) => {
        if (selectMode) {
            if (cell.kind !== 'free') { toast.info('Only free tables can be selected'); return }
            setSelected((prev) => {
                const next = new Set(prev)
                if (next.has(cell.table.id)) next.delete(cell.table.id)
                else next.add(cell.table.id)
                return next
            })
            return
        }
        setHighlightId(cell.booking ? cell.booking._id : null)
        setTableId(cell.table.id)
    }

    const startMerge = () => {
        const res = checkLine([...selected], demo.layout)
        if (!res.ok) { toast.error(res.error); return }
        setMergeError(null)
        setMergeTries(0)
        setMergeInfo({ tables: res.ordered, direction: res.direction })
    }

    // the preview shows the red error banner on the first try, and works on the second
    const submitMerge = () => {
        if (mergeTries === 0) {
            setMergeTries(1)
            setMergeError('Table-2 is already taken by Rahman (this error is only a design preview)')
            return
        }
        setMergeInfo(null)
        setSelected(new Set())
        saved('Tables merged')
    }

    const askStatus = (booking, status) => {
        if (status === 'arrived') saved(`${booking.headName} marked as seated`)
        else setConfirm({ booking, status })
    }

    const confirmText = confirm ? CONFIRM[confirm.status] : null

    return (
        <div className="min-h-screen w-full bg-gradient-to-br from-primary/15 via-white to-accent/15">
            <DashboardTopBar
                at={at}
                following={following}
                onDate={changeDate}
                onTime={changeTime}
                onPrevDay={() => moveDay(-1)}
                onNextDay={() => moveDay(1)}
                onNow={goNow}
                onNewBooking={() => setBookingForm({ mode: 'create', booking: null })}
                selectMode={selectMode}
                onToggleSelect={toggleSelect}
                onPrint={() => setShowPrint(true)}
                onSettings={() => setShowSettings(true)}
                zoom={zoom}
                onZoom={zoomBy}
                onLogout={() => toast.info('Logout (design preview)')}
            />

            <main className="flex flex-col lg:flex-row gap-4 p-4 items-start">
                <section className="w-full lg:flex-1 min-w-0">
                    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <div className="flex flex-row flex-wrap items-center justify-between gap-2 px-4 pt-3">
                            <div className="flex flex-col">
                                <h2 className="text-lg text-black font-bold">Floor</h2>
                                <span className="text-xs text-muted-foreground">{formatDay(at)}</span>
                            </div>
                            <div className="flex flex-row flex-wrap gap-1.5">
                                {CHIPS.map((chip) => (
                                    <span key={chip.key} className={`text-xs font-medium rounded-full px-2.5 py-1 ${chip.cls}`}>
                                        {counts[chip.key]} {chip.label}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="p-3 overflow-auto max-h-[70vh]">
                            <FloorCanvas
                                layout={demo.layout}
                                floor={floor}
                                zoom={zoom}
                                highlightBookingId={highlightId}
                                selectedIds={selected}
                                onCellClick={clickCell}
                                onBlockClick={(block) => setHighlightId(highlightId === block.booking._id ? null : block.booking._id)}
                            />
                        </div>

                        <div className="px-4 py-2.5 border-t border-gray-100">
                            <FloorLegend />
                        </div>
                    </div>
                </section>

                <aside className="w-full lg:w-[22rem] xl:w-[26rem] shrink-0 rounded-2xl border border-gray-200 bg-white/80 p-3 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-auto">
                    <BookingList
                        bookings={demo.bookings}
                        nameById={nameById}
                        at={at}
                        now={now}
                        highlightId={highlightId}
                        onHighlight={setHighlightId}
                        onEdit={(booking) => setBookingForm({ mode: 'edit', booking })}
                        onStatus={askStatus}
                        showClosed={showClosed}
                        onToggleClosed={() => setShowClosed((v) => !v)}
                        onNew={() => setBookingForm({ mode: 'create', booking: null })}
                    />
                </aside>
            </main>

            {selectMode && (
                <SelectionBar
                    count={selected.size}
                    onAssign={() => setAssignIds([...selected])}
                    onMerge={startMerge}
                    onClear={() => setSelected(new Set())}
                    onDone={toggleSelect}
                />
            )}

            {/* a small box to open the popups that have no button yet. It is removed when the server is connected */}
            <div className="fixed bottom-4 left-4 z-30 flex flex-col gap-1.5 rounded-xl border border-dashed border-primary/40 bg-white/90 p-2.5 text-xs shadow">
                <span className="font-semibold text-primary">Design preview</span>
                <div className="flex flex-row flex-wrap gap-1.5">
                    <button onClick={() => setShowFirst(true)} className="rounded-md border border-gray-200 bg-white px-2 py-1 hover:bg-gray-50">First visit</button>
                    <button onClick={() => toast.success('Booking created')} className="rounded-md border border-gray-200 bg-white px-2 py-1 hover:bg-gray-50">Toast ok</button>
                    <button onClick={() => toast.error('Table-2 is already taken by Rahman')} className="rounded-md border border-gray-200 bg-white px-2 py-1 hover:bg-gray-50">Toast error</button>
                    <button onClick={() => toast.info('Party of 9 has only 8 seats on its tables')} className="rounded-md border border-gray-200 bg-white px-2 py-1 hover:bg-gray-50">Toast info</button>
                </div>
            </div>

            {showFirst && <ChairPatternPopup onChoose={() => { setShowFirst(false); saved('Chairs arranged') }} />}

            {bookingForm && (
                <BookingFormPopup
                    mode={bookingForm.mode}
                    booking={bookingForm.booking}
                    defaultStart={at}
                    defaultDuration={demo.layout.settings.avgServingMinutes}
                    onClose={() => setBookingForm(null)}
                    onSubmit={() => { setBookingForm(null); saved(bookingForm.mode === 'edit' ? 'Booking updated' : 'Booking created') }}
                />
            )}

            {confirm && (
                <ConfirmPopup
                    title={confirmText.title}
                    message={`${confirm.booking.headName}: ${confirmText.message}`}
                    confirmText={confirmText.button}
                    danger={confirmText.danger}
                    onConfirm={() => { setConfirm(null); saved(`Booking ${confirm.status}`) }}
                    onCancel={() => setConfirm(null)}
                />
            )}

            {tableCell && (
                <TablePopup
                    key={tableCell.table.id}
                    cell={tableCell}
                    layout={demo.layout}
                    moveOptions={moveOptions}
                    onClose={() => setTableId(null)}
                    onAssign={() => setAssignIds([tableCell.table.id])}
                    onNewBooking={() => setBookingForm({ mode: 'create', booking: null })}
                    onSaveTemp={() => saved('Temporary chairs saved')}
                    onFree={() => { setTableId(null); saved('Table freed') }}
                    onMove={() => { setTableId(null); saved('Party moved') }}
                    onSaveSettings={() => { setTableId(null); saved('Table saved') }}
                />
            )}

            {assignIds && (
                <AssignPopup
                    title={assignIds.length === 1 ? `Assign ${nameById.get(assignIds[0])} to a booking` : `Assign ${assignIds.length} tables to a booking`}
                    bookings={offered}
                    nameById={nameById}
                    onPick={() => { setAssignIds(null); setTableId(null); setSelected(new Set()); saved('Tables assigned') }}
                    onNew={() => { setAssignIds(null); setBookingForm({ mode: 'create', booking: null }) }}
                    onClose={() => setAssignIds(null)}
                />
            )}

            {mergeInfo && (
                <MergePopup
                    tables={mergeInfo.tables}
                    direction={mergeInfo.direction}
                    layout={demo.layout}
                    bookings={offered}
                    error={mergeError}
                    onSubmit={submitMerge}
                    onClose={() => setMergeInfo(null)}
                />
            )}

            {showSettings && (
                <SettingsPopup
                    settings={demo.layout.settings}
                    onSave={() => { setShowSettings(false); saved('Settings saved') }}
                    onChangeChairs={() => { setShowSettings(false); setShowFirst(true) }}
                    onClose={() => setShowSettings(false)}
                />
            )}

            {showPrint && (
                <PrintView
                    layout={demo.layout}
                    floor={floor}
                    bookings={demo.bookings}
                    nameById={nameById}
                    at={at}
                    onClose={() => setShowPrint(false)}
                />
            )}
        </div>
    )
}

export default Dashboard
