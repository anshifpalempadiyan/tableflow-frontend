import React from 'react'
import { createPortal } from 'react-dom'
import FloorCanvas, { BASE_CELL } from './FloorCanvas'
import FloorLegend from './FloorLegend'
import Button from '../ui/Button'
import { bookingTableLabels } from '../../utils/floor'
import { formatDay, formatTime } from '../../utils/time'

// a preview of the printed pages: page 1 is the floor at the shown time, page 2 the bookings of the day.
// It is drawn straight into <body>, so the print styles in index.css can hide the rest of the app
const PrintView = ({ layout, floor, bookings, nameById, at, onClose }) => {
    const cell = Math.max(60, Math.min(150, Math.floor(1000 / layout.columns), Math.floor(480 / layout.rows)))
    const list = bookings
        .filter((b) => b.status === 'booked' || b.status === 'arrived')
        .sort((a, b) => new Date(a.startAt) - new Date(b.startAt))

    return createPortal(
        <div className="print-overlay fixed inset-0 z-[60] overflow-auto bg-slate-300/95">
            <div className="print:hidden sticky top-0 z-10 flex flex-row items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3">
                <div className="flex flex-col">
                    <span className="text-sm font-bold text-black">Print preview</span>
                    <span className="text-xs text-muted-foreground">A4 landscape, 2 pages</span>
                </div>
                <div className="flex flex-row gap-2">
                    <Button onClick={() => window.print()}>Print</Button>
                    <Button variant="outline" onClick={onClose}>Close</Button>
                </div>
            </div>

            <div id="print-area" className="mx-auto my-5 flex w-[1123px] max-w-full flex-col gap-5 print:my-0 print:gap-0">
                <section className="flex flex-col gap-3 bg-white p-8 shadow-lg print:p-0 print:shadow-none">
                    <div className="flex flex-row items-end justify-between border-b border-gray-300 pb-2">
                        <div>
                            <h1 className="text-2xl font-bold text-black">Floor plan</h1>
                            <p className="text-sm text-slate-600">{formatDay(at)} at {formatTime(at)}</p>
                        </div>
                        <p className="text-xs text-slate-500">{layout.tables.filter((t) => !t.disabled).length} tables</p>
                    </div>
                    <div className="py-2">
                        <FloorCanvas layout={layout} floor={floor} zoom={cell / BASE_CELL} />
                    </div>
                    <FloorLegend />
                </section>

                <section className="print-page-break flex flex-col gap-3 bg-white p-8 shadow-lg print:p-0 print:shadow-none">
                    <div className="border-b border-gray-300 pb-2">
                        <h1 className="text-2xl font-bold text-black">Bookings</h1>
                        <p className="text-sm text-slate-600">{formatDay(at)} · {list.length} booking{list.length === 1 ? '' : 's'}</p>
                    </div>
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr className="border-b-2 border-gray-400 text-left text-xs uppercase tracking-wide text-slate-600">
                                <th className="py-2 pr-3">Time</th>
                                <th className="py-2 pr-3">Guest</th>
                                <th className="py-2 pr-3">People</th>
                                <th className="py-2 pr-3">Phone</th>
                                <th className="py-2 pr-3">Tables</th>
                                <th className="py-2">Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {list.map((b) => (
                                <tr key={b._id} className="border-b border-gray-200 align-top">
                                    <td className="py-2 pr-3 whitespace-nowrap">{formatTime(b.startAt)} – {formatTime(b.endAt)}</td>
                                    <td className="py-2 pr-3 font-medium text-black">{b.headName}</td>
                                    <td className="py-2 pr-3">{b.partySize}</td>
                                    <td className="py-2 pr-3 whitespace-nowrap">{b.phone}</td>
                                    <td className="py-2 pr-3">{bookingTableLabels(b, nameById).join(', ') || '—'}</td>
                                    <td className="py-2 text-slate-600">{b.notes}</td>
                                </tr>
                            ))}
                            {list.length === 0 && (
                                <tr><td colSpan={6} className="py-6 text-center text-slate-500">No bookings.</td></tr>
                            )}
                        </tbody>
                    </table>
                </section>
            </div>
        </div>,
        document.body
    )
}

export default PrintView