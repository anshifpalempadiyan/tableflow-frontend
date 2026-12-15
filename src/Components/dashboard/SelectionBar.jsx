import React from 'react'

const SelectionBar = ({ count, onAssign, onMerge, onClear, onDone }) => (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex flex-row flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/60 bg-white/80 backdrop-blur-xl px-4 py-2.5 shadow-[0_8px_32px_rgba(31,38,135,0.18)]" data-testid="selection-bar">
        <span className="text-sm text-black font-medium">
            {count === 0 ? 'Tap free tables to select them' : `${count} table${count > 1 ? 's' : ''} selected`}
        </span>
        <button onClick={onAssign} disabled={count === 0} className={`h-8 px-3 rounded-lg bg-primary text-white text-xs hover:bg-primary/85 ${count === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}>
            Assign to a booking
        </button>
        <button onClick={onMerge} disabled={count < 2} className={`h-8 px-3 rounded-lg border border-primary text-primary bg-white text-xs hover:bg-primary/5 ${count < 2 ? 'opacity-50 cursor-not-allowed' : ''}`}>
            Merge
        </button>
        <button onClick={onClear} disabled={count === 0} className={`h-8 px-3 rounded-lg border border-gray-200 bg-white text-black text-xs hover:bg-gray-50 ${count === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}>
            Clear
        </button>
        <button onClick={onDone} className="h-8 px-3 rounded-lg border border-gray-200 bg-white text-black text-xs hover:bg-gray-50">
            Done
        </button>
    </div>
)

export default SelectionBar