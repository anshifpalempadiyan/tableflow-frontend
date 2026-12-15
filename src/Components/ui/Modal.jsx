import React, { useEffect } from 'react'
import { Icon } from '@iconify/react'

const WIDTH = { sm: 'sm:max-w-sm', md: 'sm:max-w-md', lg: 'sm:max-w-2xl', xl: 'sm:max-w-4xl' }

// onClose missing = the popup cannot be dismissed (no cross, no Escape, no click outside)
const Modal = ({ title, subtitle, onClose, size = 'md', footer, children, label }) => {
    useEffect(() => {
        if (!onClose) return undefined
        const onKey = (e) => { if (e.key === 'Escape') onClose() }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener('keydown', onKey)
    }, [onClose])

    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={label || title}
            onMouseDown={(e) => { if (onClose && e.target === e.currentTarget) onClose() }}
        >
            <div className={`flex w-full ${WIDTH[size]} max-h-[92vh] flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-gray-200 bg-white shadow-2xl`}>
                <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
                    <div className="min-w-0">
                        <h5 className="truncate text-lg font-bold text-black">{title}</h5>
                        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
                    </div>
                    {onClose && (
                        <button type="button" aria-label="Close" onClick={onClose} className="rounded-lg p-1 text-black/50 hover:bg-gray-100 hover:text-black">
                            <Icon icon="charm:cross" className="h-5 w-5" />
                        </button>
                    )}
                </div>

                <div className="flex-1 overflow-auto px-5 py-4">{children}</div>

                {footer && (
                    <div className="flex flex-row flex-wrap items-center justify-end gap-2 border-t border-gray-100 bg-gray-50/60 px-5 py-3">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    )
}

export default Modal