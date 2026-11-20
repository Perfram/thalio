'use client'

import React from 'react'
import { RowLabelProps, useRowLabel } from '@payloadcms/ui'

export const PartnerRowLabel: React.FC<RowLabelProps> = () => {
  const data = useRowLabel<{ name?: string | null }>()

  const index = data.rowNumber !== undefined ? data.rowNumber + 1 : ''
  const label = data?.data?.name ? `Partner ${index}: ${data.data.name}` : `Partner ${index || ''}`.trim()

  return <div>{label}</div>
}
