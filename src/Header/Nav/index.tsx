'use client'

import React from 'react'

import type { Header as HeaderType } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'
import { NavDropdown } from './NavDropdown'

export const HeaderNav: React.FC<{ data: HeaderType; className?: string }> = ({
  data,
  className,
}) => {
  const navItems = data?.navItems || []

  if (navItems.length === 0) return null

  return (
    <nav className={cn('items-center gap-0.5', className)}>
      {navItems.map((item, i) => {
        const hasChildren = (item.children?.length ?? 0) > 0

        if (hasChildren) {
          return <NavDropdown key={i} link={item.link} items={item.children!} />
        }

        return (
          <CMSLink
            key={i}
            {...item.link}
            appearance="link"
            className="rounded-full px-3 py-2 text-sm font-medium text-foreground/80 no-underline transition-colors hover:text-foreground hover:no-underline"
          />
        )
      })}
    </nav>
  )
}
