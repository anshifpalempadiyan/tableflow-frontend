import { spreadChairs } from '../utils/chairs'

const MIN = 60 * 1000
const iso = (m) => new Date(Date.now() + m * MIN).toISOString()
const zero = { top: 0, bottom: 0, left: 0, right: 0 }

// a layout of 3 rows x 6 columns, with a few tables of other sizes and one disabled table
const SEATS = { '0-5': 2, '1-0': 6, '1-3': 6, '2-1': 6, '2-2': 2 }

const makeLayout = () => {
    const tables = []
    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
            const id = `${r}-${c}`
            const seats = SEATS[id] || 4
            tables.push({
                id,
                name: `Table-${r * 6 + c + 1}`,
                row: r,
                column: c,
                seats,
                disabled: id === '2-5',
                chairs: spreadChairs(seats, 'horizontal'),
                mergeRules: { horizontal: true, vertical: true },
            })
        }
    }
    return {
        rows: 3,
        columns: 6,
        setupStep: 3,
        dashboardReady: true,
        chairPattern: 'horizontal',
        settings: { avgServingMinutes: 90, bufferMinutes: 0, timeZone: 'UTC' },
        tables,
    }
}

const booking = (o) => ({
    phone: '98765 43210',
    notes: '',
    durationMinutes: 90,
    tables: [],
    merges: [],
    capacity: 0,
    ...o,
})

const makeBookings = () => [
    // booked, one table with a temporary chair
    booking({
        _id: 'b1', headName: 'Rahman', partySize: 5, status: 'booked',
        startAt: iso(-10), endAt: iso(80),
        tables: [{ tableId: '0-0', tempChairs: { ...zero, top: 1 } }],
        capacity: 5,
    }),
    // seated, three tables merged side by side, two temporary chairs
    booking({
        _id: 'b2', headName: 'Ibrahim family', partySize: 14, status: 'arrived',
        startAt: iso(-40), endAt: iso(50), notes: 'Window side, cake at 8',
        merges: [{
            id: 'm1', tableIds: ['0-2', '0-3', '0-4'], direction: 'horizontal', arrangement: null,
            tempChairs: { ...zero, top: 2 },
            view: {
                direction: 'horizontal', tableIds: ['0-2', '0-3', '0-4'],
                baseCapacity: 12, tempTotal: 2, capacity: 14,
                outer: { top: 6, bottom: 6, left: 0, right: 0 },
                computedOuter: { top: 6, bottom: 6, left: 0, right: 0 },
                arrangementStale: false, tempChairs: { ...zero, top: 2 },
            },
        }],
        capacity: 14,
    }),
    // seated and past the planned end: "Over time"
    booking({
        _id: 'b3', headName: 'Salim', partySize: 4, status: 'arrived',
        startAt: iso(-120), endAt: iso(-30),
        tables: [{ tableId: '1-1', tempChairs: zero }],
        capacity: 4,
    }),
    // booked, two tables merged one above the other, a little too small for the party
    booking({
        _id: 'b4', headName: 'Nair', partySize: 9, status: 'booked',
        startAt: iso(-5), endAt: iso(85),
        merges: [{
            id: 'm2', tableIds: ['1-4', '2-4'], direction: 'vertical', arrangement: null,
            tempChairs: zero,
            view: {
                direction: 'vertical', tableIds: ['1-4', '2-4'],
                baseCapacity: 8, tempTotal: 0, capacity: 8,
                outer: { top: 2, bottom: 2, left: 2, right: 2 },
                computedOuter: { top: 2, bottom: 2, left: 2, right: 2 },
                arrangementStale: false, tempChairs: zero,
            },
        }],
        capacity: 8,
    }),
    // later today, no tables yet
    booking({
        _id: 'b5', headName: 'Thomas', partySize: 6, status: 'booked',
        startAt: iso(150), endAt: iso(240),
    }),
    // finished and cancelled ones (shown with "Show finished")
    booking({
        _id: 'b6', headName: 'Joseph', partySize: 3, status: 'completed',
        startAt: iso(-200), endAt: iso(-110),
        tables: [{ tableId: '1-2', tempChairs: zero }], capacity: 4,
    }),
    booking({
        _id: 'b7', headName: 'Anwar', partySize: 2, status: 'cancelled',
        startAt: iso(-60), endAt: iso(30),
    }),
]

export const makeDemo = () => ({ layout: makeLayout(), bookings: makeBookings() })