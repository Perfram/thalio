'use client'

import { DynamicIcon, type IconName } from 'lucide-react/dynamic'
import React from 'react'

export const ContactCardIcon: React.FC<{ name: string }> = ({ name }) => {
  return <DynamicIcon aria-hidden name={name as IconName} size={20} />
}
