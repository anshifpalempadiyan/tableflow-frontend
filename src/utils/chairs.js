export const SIDES = ['top', 'bottom', 'left', 'right']
export const EMPTY_CHAIRS = { top: 0, bottom: 0, left: 0, right: 0 }

// the same rule as the server: how many chairs on each side of a table with `seats` chairs
export const spreadChairs = (seats, pattern) => {
    const chairs = { top: 0, bottom: 0, left: 0, right: 0 }

    if (pattern === 'horizontal') {
        chairs.top = Math.ceil(seats / 2)
        chairs.bottom = Math.floor(seats / 2)
    } else if (pattern === 'vertical') {
        chairs.left = Math.ceil(seats / 2)
        chairs.right = Math.floor(seats / 2)
    } else if (pattern === 'around') {
        if (seats < 4) {
            SIDES.slice(0, seats).forEach((side) => { chairs[side] = 1 })
        } else {
            chairs.left = 1
            chairs.right = 1
            const rest = seats - 2
            chairs.top = Math.ceil(rest / 2)
            chairs.bottom = Math.floor(rest / 2)
        }
    }
    return chairs
}

export const chairTotal = (chairs) => SIDES.reduce((sum, side) => sum + (chairs?.[side] || 0), 0)

// the chairs to draw for a table: its own, or worked out from the pattern when they were never arranged
export const chairsOfTable = (table, pattern) =>
    chairTotal(table.chairs) === table.seats
        ? { ...EMPTY_CHAIRS, ...table.chairs }
        : spreadChairs(table.seats, pattern || 'horizontal')