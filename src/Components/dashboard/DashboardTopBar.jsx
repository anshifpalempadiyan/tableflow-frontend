import React from 'react'
import { Icon } from '@iconify/react'
import Logo from '../Logo'
import { toDateInput, toTimeInput } from '../../utils/time'

const field = 'h-9 px-2 rounded-lg border border-gray-200 bg-white text-sm text-black focus:outline-none focus:border-primary/60'
const square = 'h-9 w-9 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-black hover:bg-gray-50'

const DashboardTopBar = ({ at, following, onDate, onTime, onPrevDay, onNextDay, onNow, onNewBooking, selectMode, onToggleSelect, onPrint, onSettings, zoom, onZoom, onLogout }) => (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur border-b border-gray-200">
        <div className="flex flex-row flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5">
            <div className="order-1">
                <Logo />
            </div>

            <div className="order-3 lg:order-2 w-full lg:w-auto flex flex-row items-center justify-center gap-2">
                <button onClick={onPrevDay} className={square} aria-label="Previous day">
                    <Icon icon="line-md:arrow-left" className="w-4 h-4" />
                </button>
                <input aria-label="Date" type="date" className={field} value={toDateInput(at)} onChange={(e) => onDate(e.target.value)} />
                <input aria-label="Time" type="time" className={field} value={toTimeInput(at)} onChange={(e) => onTime(e.target.value)} />
                <button onClick={onNextDay} className={square} aria-label="Next day">
                    <Icon icon="line-md:arrow-right" className="w-4 h-4" />
                </button>
                <button
                    onClick={onNow}
                    className={`h-9 px-3 rounded-lg text-sm border ${following ? 'bg-primary text-white border-primary' : 'bg-white text-black border-gray-200 hover:bg-gray-50'}`}
                >
                    Now
                </button>

                <span className="mx-1 h-6 w-px bg-gray-200" />

                <button onClick={() => onZoom(-0.1)} className={square} aria-label="Zoom out">
                    <Icon icon="ic:round-minus" className="w-4 h-4" />
                </button>
                <span className="w-11 text-center text-xs text-muted-foreground">{Math.round(zoom * 100)}%</span>
                <button onClick={() => onZoom(0.1)} className={square} aria-label="Zoom in">
                    <Icon icon="ic:round-plus" className="w-4 h-4" />
                </button>
            </div>

            <div className="order-2 lg:order-3 flex flex-row items-center gap-2">
                <button onClick={onPrint} className={square} aria-label="Print">
                    <Icon icon="ic:round-print" className="w-4 h-4" />
                </button>
                <button onClick={onSettings} className={square} aria-label="Settings">
                    <Icon icon="ic:round-settings" className="w-4 h-4" />
                </button>
                <button
                    onClick={onToggleSelect}
                    aria-pressed={selectMode}
                    className={`h-9 px-3 rounded-lg border text-sm ${selectMode ? 'bg-primary/10 text-primary border-primary' : 'bg-white text-black border-gray-200 hover:bg-gray-50'}`}
                >
                    Select tables
                </button>
                <button onClick={onNewBooking} className="h-9 px-4 rounded-lg bg-primary text-white text-sm hover:bg-primary/85 flex items-center gap-1.5">
                    <Icon icon="ic:sharp-plus" className="w-4 h-4" />
                    New booking
                </button>
                <button onClick={onLogout} className="h-9 px-3 rounded-lg border border-gray-200 bg-white text-sm text-black hover:bg-gray-50">
                    Logout
                </button>
            </div>
        </div>
    </header>
)

export default DashboardTopBar