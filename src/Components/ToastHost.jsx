import { Icon } from '@iconify/react'
import { useToastStore } from '../store/toastStore'

const styles = {
    success: { icon: 'fluent:checkmark-circle-24-filled', color: 'text-green-600' },
    error: { icon: 'fluent:dismiss-circle-24-filled', color: 'text-red-600' },
    info: { icon: 'fluent:info-24-filled', color: 'text-primary' },
}

const ToastHost = () => {
    const toasts = useToastStore((s) => s.toasts)
    const remove = useToastStore((s) => s.remove)

    return (
        <div className="fixed top-5 right-5 z-[100] flex flex-col gap-3 pointer-events-none">
            {toasts.map((t) => {
                const s = styles[t.type] || styles.info
                return (
                    <div
                        key={t.id}
                        role="status"
                        className="pointer-events-auto animate-toast-in flex items-center gap-3 min-w-[280px] max-w-[380px] rounded-2xl border border-white/50 bg-white/60 backdrop-blur-xl px-4 py-3 shadow-[0_8px_32px_rgba(31,38,135,0.18)]"
                    >
                        <Icon icon={s.icon} className={`h-6 w-6 shrink-0 ${s.color}`} />
                        <p className="flex-1 text-sm font-medium text-black/80">{t.message}</p>
                        <button onClick={() => remove(t.id)} aria-label="Close" className="text-black/40 hover:text-black/70">
                            <Icon icon="fluent:dismiss-16-regular" className="h-4 w-4" />
                        </button>
                    </div>
                )
            })}
        </div>
    )
}

export default ToastHost