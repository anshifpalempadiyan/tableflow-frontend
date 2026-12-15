export const MINUTE = 60 * 1000

const pad = (n) => String(n).padStart(2, '0')

export const startOfDay = (date) => {
    const d = new Date(date)
    d.setHours(0, 0, 0, 0)
    return d
}

export const addDays = (date, days) => {
    const d = new Date(date)
    d.setDate(d.getDate() + days)
    return d
}

export const addMinutes = (date, minutes) => new Date(new Date(date).getTime() + minutes * MINUTE)

// values for <input type="date"> and <input type="time">, in the browser's own time zone
export const toDateInput = (date) => {
    const d = new Date(date)
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
export const toTimeInput = (date) => {
    const d = new Date(date)
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// the two input values back to a Date (read as local time). null when one is empty or wrong
export const fromInputs = (dateText, timeText) => {
    if (!dateText || !timeText) return null
    const d = new Date(`${dateText}T${timeText}`)
    return Number.isNaN(d.getTime()) ? null : d
}

export const nextQuarterHour = (date = new Date()) => {
    const d = new Date(date)
    d.setSeconds(0, 0)
    const rest = d.getMinutes() % 15
    if (rest !== 0 || date.getSeconds() > 0 || date.getMilliseconds() > 0) {
        d.setMinutes(d.getMinutes() + (15 - rest))
    }
    return d
}

export const formatTime = (date) =>
    new Date(date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

export const formatDay = (date) =>
    new Date(date).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })

export const isSameDay = (a, b) => toDateInput(a) === toDateInput(b)

export const browserTimeZone = () => {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    } catch (error) {
        return 'UTC'
    }
}