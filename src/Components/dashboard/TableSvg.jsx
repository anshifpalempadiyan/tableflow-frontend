import React from 'react'
import { fitText } from '../../utils/floor'

// the look of the table rectangle for each state
const KIND = {
    free: 'fill-white stroke-available',
    booked: 'fill-reserved/15 stroke-reserved',
    arrived: 'fill-occupied/20 stroke-occupied',
    overstay: 'fill-red-100 stroke-red-500',
    disabled: 'fill-disabled/30 stroke-disabled',
}

// one table (or one merged block) with its chairs, drawn as SVG.
// `lines` are up to 3 lines of text shown inside the table
const TableSvg = ({ geometry, lines = [], kind = 'free', selected = false, highlighted = false, onClick, title }) => {
    const { width, height, rect, chairs } = geometry
    const textLines = lines.slice(0, 3)
    const lineGap = 15
    const firstY = rect.y + rect.h / 2 - ((textLines.length - 1) * lineGap) / 2 + 4

    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="xMidYMid meet"
            className={`w-full h-full ${onClick ? 'cursor-pointer' : ''}`}
            onClick={onClick}
            role={onClick ? 'button' : 'img'}
            aria-label={title}
            data-kind={kind}
        >
            {title && <title>{title}</title>}

            {chairs.map((c, i) => (
                <circle
                    key={i}
                    cx={c.cx}
                    cy={c.cy}
                    r={c.r}
                    strokeWidth="1.5"
                    strokeDasharray={c.temp ? '3 2' : undefined}
                    className={c.temp ? 'fill-amber-200 stroke-amber-500' : 'fill-white stroke-slate-400'}
                    data-chair={c.temp ? 'temp' : 'base'}
                />
            ))}

            {(selected || highlighted) && (
                <rect
                    x={rect.x - 4}
                    y={rect.y - 4}
                    width={rect.w + 8}
                    height={rect.h + 8}
                    rx="11"
                    fill="none"
                    strokeWidth="3"
                    className={`stroke-primary ${highlighted && !selected ? 'animate-pulse' : ''}`}
                />
            )}

            <rect
                x={rect.x}
                y={rect.y}
                width={rect.w}
                height={rect.h}
                rx="8"
                strokeWidth="2"
                strokeDasharray={kind === 'disabled' ? '6 4' : undefined}
                className={KIND[kind] || KIND.free}
            />

            {textLines.map((line, i) => (
                <text
                    key={i}
                    x={rect.x + rect.w / 2}
                    y={firstY + i * lineGap}
                    textAnchor="middle"
                    fontSize={i === 0 ? 12 : 10.5}
                    fontWeight={i === 0 ? 700 : 500}
                    className={i === 0 ? 'fill-slate-800' : 'fill-slate-600'}
                >
                    {fitText(String(line), rect.w - 10, i === 0 ? 12 : 10.5)}
                </text>
            ))}
        </svg>
    )
}

export default TableSvg