import { cn } from '@/utilities/ui'
import * as React from 'react'

export const Width: React.FC<{
  children: React.ReactNode
  className?: string
  width?: number | string
}> = ({ children, className, width }) => {
  const pct = width != null && width !== '' ? Number(width) : 100
  const fieldWidth = `${Number.isFinite(pct) ? pct : 100}%`

  return (
    <div
      className={cn('mb-6 w-full px-2 md:w-[var(--field-width)]', className)}
      style={{ ['--field-width' as string]: fieldWidth }}
    >
      {children}
    </div>
  )
}
