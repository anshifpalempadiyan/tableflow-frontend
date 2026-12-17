import React, { useEffect, useMemo, useState } from 'react'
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
import BlockPopup from '../Components/dashboard/BlockPopup'
import { DndContext, DragOverlay } from '@dnd-kit/core'
import SettingsPopup from '../Components/dashboard/SettingsPopup'
import PrintView from '../Components/dashboard/PrintView'
import { buildFloorState } from '../utils/floor'
import { checkLine } from '../utils/merge'
import { offerBookings } from '../utils/assign'
import { addDays, formatDay, fromInputs, toDateInput, toTimeInput } from '../utils/time'
import { toast } from '../store/toastStore'
import useDashboardData from '../hooks/useDashboardData'
import useDashboardActions from '../hooks/useDashboardActions'
import useMergeActions from '../hooks/useMergeActions'
import useMergeDrag from '../hooks/useMergeDrag'
import useTableActions from '../hooks/useTableActions'
import useMoveOptions from '../hooks/useMoveOptions'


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

// const saved = (what) => toast.success(`${what} (design preview: nothing was saved)`)




// const noop = () => {}


const Dashboard = () => {
    const { phase, retry, layout, setLayout, bookings, at, setAt, following, setFollowing, now, reload, goNow } = useDashboardData()
    const actions = useDashboardActions({ layout, setLayout, reload })
    const tableActions = useTableActions({ setLayout, reload })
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
    const [blockEdit, setBlockEdit] = useState(null)          // { block, tables, direction, extraTable }
    const [changeChairs, setChangeChairs] = useState(false)
    const [showSettings, setShowSettings] = useState(false)
    const [showPrint, setShowPrint] = useState(false)

    const floor = useMemo(() => (layout ? buildFloorState(layout, bookings, at, now) : null), [layout, bookings, at, now])
    const nameById = useMemo(() => new Map((layout?.tables || []).map((t) => [t.id, t.name])), [layout])
    const offered = useMemo(() => offerBookings(bookings), [bookings])
    const mergeActions = useMergeActions({ reload, nameById })
    const drag = useMergeDrag({
        layout,
        floor,
        enabled: !selectMode,
        onCreate: (d) => { mergeActions.clearError(); setMergeInfo({ tables: d.tables, direction: d.direction, bookingId: d.bookingId }) },
        onExtend: (d) => { mergeActions.clearError(); setBlockEdit({ block: d.block, tables: d.ordered, direction: d.direction, extraTable: d.extraTable }) },
    })


    const counts = useMemo(() => {
        const c = { free: 0, booked: 0, seated: 0, disabled: 0 }
        if (!floor) return c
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

    const tableCell = tableId && floor ? floor.cells.find((c) => c.table.id === tableId) : null
    const moveOptions = useMoveOptions(tableCell ? tableCell.booking : null, nameById)

    useEffect(() => {
        if (!floor) return
        setSelected((prev) => {
            const free = new Set(floor.cells.filter((c) => c.kind === 'free').map((c) => c.table.id))
            const next = new Set([...prev].filter((id) => free.has(id)))
            return next.size === prev.size ? prev : next
        })
    }, [floor])


    const changeDate = (text) => {
        const d = fromInputs(text, toTimeInput(at))
        if (d) { setAt(d); setFollowing(false) }
    }
    const changeTime = (text) => {
        const d = fromInputs(toDateInput(at), text)
        if (d) { setAt(d); setFollowing(false) }
    }
    const moveDay = (days) => { setAt(addDays(at, days)); setFollowing(false) }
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
        const res = checkLine([...selected], layout)
        if (!res.ok) { toast.error(res.error); return }
        mergeActions.clearError()
        setMergeInfo({ tables: res.ordered, direction: res.direction, bookingId: null })
    }

    // the preview shows the red error banner on the first try, and works on the second
    // const submitMerge = () => {
    //     if (mergeTries === 0) {
    //         setMergeTries(1)
    //         setMergeError('Table-2 is already taken by Rahman (this error is only a design preview)')
    //         return
    //     }
    //     setMergeInfo(null)
    //     setSelected(new Set())
    //     saved('Tables merged')
    // }

    const submitMerge = async (form) => {
        const done = await mergeActions.create({
            tableIds: mergeInfo.tables.map((t) => t.id),
            form,
        })
        if (done) { setMergeInfo(null); setSelected(new Set()) }
    }

    // a click on a merged block: change it, take a table out, or unmerge
    const openBlock = (block) => {
        if (selectMode) return
        setHighlightId(block.booking._id)
        mergeActions.clearError()
        const byId = new Map(layout.tables.map((t) => [t.id, t]))
        setBlockEdit({ block, tables: block.tableIds.map((id) => byId.get(id)), direction: block.direction, extraTable: null })
    }

    const askStatus = (booking, status) => {
        if (status === 'arrived') actions.changeStatus(booking, status)
        else setConfirm({ booking, status })
    }

    if (phase === 'loading') {
        return <div className="min-h-screen w-full flex items-center justify-center text-muted-foreground">Loading your floor...</div>
    }

    if (phase === 'failed') {
        return (
            <div className="min-h-screen w-full flex flex-col items-center justify-center gap-3">
                <p className="text-muted-foreground">Could not reach the server.</p>
                <button onClick={retry} className="h-9 px-4 rounded-lg bg-primary text-white text-sm hover:bg-primary/85">Try again</button>
            </div>
        )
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
                onLogout={actions.logout}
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
                            <DndContext
                                sensors={drag.sensors}
                                onDragStart={drag.onDragStart}
                                onDragEnd={drag.onDragEnd}
                                onDragCancel={drag.onDragCancel}
                            >
                                <FloorCanvas
                                    layout={layout}
                                    floor={floor}
                                    zoom={zoom}
                                    highlightBookingId={highlightId}
                                    selectedIds={selected}
                                    onCellClick={clickCell}
                                    onBlockClick={openBlock}
                                    dnd
                                    canDrag={drag.canDrag}
                                />
                                <DragOverlay>
                                    {drag.activeCell && (
                                        <div className="rounded-lg border border-primary bg-white px-3 py-1.5 text-sm font-semibold text-primary shadow-lg">
                                            {drag.activeCell.table.name}
                                        </div>
                                    )}
                                </DragOverlay>
                            </DndContext>
                        </div>

                        <div className="px-4 py-2.5 border-t border-gray-100">
                            <FloorLegend />
                        </div>
                    </div>
                </section>

                <aside className="w-full lg:w-[22rem] xl:w-[26rem] shrink-0 rounded-2xl border border-gray-200 bg-white/80 p-3 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-auto">
                    <BookingList
                        bookings={bookings}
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
            {/* <div className="fixed bottom-4 left-4 z-30 flex flex-col gap-1.5 rounded-xl border border-dashed border-primary/40 bg-white/90 p-2.5 text-xs shadow">
                <span className="font-semibold text-primary">Design preview</span>
                <div className="flex flex-row flex-wrap gap-1.5">
                    <button onClick={() => setShowFirst(true)} className="rounded-md border border-gray-200 bg-white px-2 py-1 hover:bg-gray-50">First visit</button>
                    <button onClick={() => toast.success('Booking created')} className="rounded-md border border-gray-200 bg-white px-2 py-1 hover:bg-gray-50">Toast ok</button>
                    <button onClick={() => toast.error('Table-2 is already taken by Rahman')} className="rounded-md border border-gray-200 bg-white px-2 py-1 hover:bg-gray-50">Toast error</button>
                    <button onClick={() => toast.info('Party of 9 has only 8 seats on its tables')} className="rounded-md border border-gray-200 bg-white px-2 py-1 hover:bg-gray-50">Toast info</button>
                </div>
            </div> */}

            {/* {showFirst && <ChairPatternPopup onChoose={() => { setShowFirst(false); saved('Chairs arranged') }} />} */}

            {(!layout.dashboardReady || changeChairs) && (
                <ChairPatternPopup
                    busy={actions.busy}
                    onChoose={async (pattern) => { if (await actions.chooseChairs(pattern)) setChangeChairs(false) }}
                    onClose={layout.dashboardReady ? () => setChangeChairs(false) : undefined}
                />
            )}

            {bookingForm && (
                <BookingFormPopup
                    mode={bookingForm.mode}
                    booking={bookingForm.booking}
                    defaultStart={at}
                    defaultDuration={layout.settings.avgServingMinutes}
                    busy={actions.busy || tableActions.busy}
                    onClose={() => setBookingForm(null)}
                    onSubmit={async (body) => {
                        const done = bookingForm.tableIds
                            ? await tableActions.createWithTables(body, bookingForm.tableIds)
                            : await actions.saveBooking(bookingForm.mode, bookingForm.booking, body)
                        if (done) { setBookingForm(null); setTableId(null); setSelected(new Set()) }
                    }}
                />
            )}

            {confirm && (
                <ConfirmPopup
                    title={confirmText.title}
                    message={`${confirm.booking.headName}: ${confirmText.message}`}
                    confirmText={confirmText.button}
                    danger={confirmText.danger}
                    busy={actions.busy}
                    onConfirm={async () => { await actions.changeStatus(confirm.booking, confirm.status); setConfirm(null) }}
                    onCancel={() => setConfirm(null)}
                />
            )}

            {tableCell && (
                <TablePopup
                    key={tableCell.table.id}
                    cell={tableCell}
                    layout={layout}
                    moveOptions={moveOptions}
                    busy={tableActions.busy}
                    onClose={() => setTableId(null)}
                    onAssign={() => setAssignIds([tableCell.table.id])}
                    onNewBooking={() => { setBookingForm({ mode: 'create', booking: null, tableIds: [tableCell.table.id] }); setTableId(null) }}
                    onSaveTemp={(booking, id, chairs) => tableActions.saveTemp(booking, id, chairs)}
                    onFree={async (booking, id) => { if (await tableActions.freeTable(booking, id)) setTableId(null) }}
                    onMove={async (booking, fromId, toId) => { if (await tableActions.moveTable(booking, fromId, toId)) setTableId(null) }}
                    onSaveSettings={async (id, body) => { if (await tableActions.saveSettings(id, body)) setTableId(null) }}
                />
            )}

            {assignIds && (
                <AssignPopup
                    title={assignIds.length === 1 ? `Assign ${nameById.get(assignIds[0])} to a booking` : `Assign ${assignIds.length} tables to a booking`}
                    bookings={offered}
                    nameById={nameById}
                    busy={tableActions.busy}
                    onPick={async (booking) => { if (await tableActions.assignTo(booking, assignIds)) { setAssignIds(null); setTableId(null); setSelected(new Set()) } }}
                    onNew={() => { setBookingForm({ mode: 'create', booking: null, tableIds: assignIds }); setAssignIds(null); setTableId(null) }}
                    onClose={() => setAssignIds(null)}
                />
            )}

            {mergeInfo && (
                <MergePopup
                    tables={mergeInfo.tables}
                    direction={mergeInfo.direction}
                    layout={layout}
                    bookings={offered}
                    defaultBookingId={mergeInfo.bookingId}
                    defaultStart={at}
                    defaultDuration={layout.settings.avgServingMinutes}
                    error={mergeActions.error}
                    busy={mergeActions.busy}
                    onSubmit={submitMerge}
                    onClose={() => setMergeInfo(null)}
                />
            )}

            {blockEdit && (
                <BlockPopup
                    key={blockEdit.block.key + (blockEdit.extraTable ? blockEdit.extraTable.id : '')}
                    block={blockEdit.block}
                    tables={blockEdit.tables}
                    direction={blockEdit.direction}
                    extraTable={blockEdit.extraTable}
                    layout={layout}
                    error={mergeActions.error}
                    busy={mergeActions.busy}
                    onSave={async (body) => { if (await mergeActions.update(blockEdit.block, body)) setBlockEdit(null) }}
                    onUnmerge={async () => { if (await mergeActions.remove(blockEdit.block)) setBlockEdit(null) }}
                    onClose={() => setBlockEdit(null)}
                />
            )}

            {showSettings && (
                <SettingsPopup
                    settings={layout.settings}
                    busy={actions.busy}
                    onSave={async (body) => { if (await actions.saveSettings(body)) setShowSettings(false) }}
                    onChangeChairs={() => { setShowSettings(false); setChangeChairs(true) }}
                    onClose={() => setShowSettings(false)}
                />
            )}

            {showPrint && (
                <PrintView
                    layout={layout}
                    floor={floor}
                    bookings={bookings}
                    nameById={nameById}
                    at={at}
                    onClose={() => setShowPrint(false)}
                />
            )}
        </div>
    )
}

export default Dashboard

