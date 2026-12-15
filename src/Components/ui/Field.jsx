import React from 'react'
import { labelClass, errorClass } from './styles'

const Field = ({ label, htmlFor, error, hint, className = '', children }) => (
    <div className={`flex flex-col gap-1 ${className}`}>
        <label htmlFor={htmlFor} className={labelClass}>{label}</label>
        {children}
        {error ? <p className={errorClass}>{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
)

export default Field