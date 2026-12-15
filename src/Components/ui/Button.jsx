import React from 'react'

const VARIANT = {
    primary: 'bg-primary text-white border border-primary hover:bg-primary/85',
    outline: 'bg-white text-black border border-gray-200 hover:bg-gray-50',
    soft: 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15',
    danger: 'bg-red-500 text-white border border-red-500 hover:bg-red-600',
    dangerOutline: 'bg-white text-red-600 border border-red-200 hover:bg-red-50',
}
const SIZE = { sm: 'h-8 px-3 text-xs', md: 'h-9 px-4 text-sm', lg: 'h-10 px-5 text-sm' }

const Button = ({ variant = 'primary', size = 'md', className = '', children, ...rest }) => (
    <button
        type="button"
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT[variant]} ${SIZE[size]} ${className}`}
        {...rest}
    >
        {children}
    </button>
)

export default Button