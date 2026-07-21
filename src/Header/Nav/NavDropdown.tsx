'use client'

import React, { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'

import type { Header as HeaderType } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { usePathname } from '@/i18n/navigation'
import { cn } from '@/utilities/ui'

type NavItem = NonNullable<HeaderType['navItems']>[number]

interface NavDropdownProps {
  link: NavItem['link']
  items: NonNullable<NavItem['children']>
}

export const NavDropdown: React.FC<NavDropdownProps> = ({ link, items }) => {
  const [open, setOpen] = useState(false)
  const closeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const show = () => {
    if (closeTimeout.current) clearTimeout(closeTimeout.current)
    setOpen(true)
  }

  const hide = () => {
    if (closeTimeout.current) clearTimeout(closeTimeout.current)
    closeTimeout.current = setTimeout(() => setOpen(false), 150)
  }

  return (
    <div ref={containerRef} className="relative" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : show())}
        className="flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
      >
        {link?.label}
        <ChevronDown
          className={cn('size-3.5 transition-transform duration-200', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      <div
        className={cn(
          'absolute left-1/2 top-full z-50 mt-3 w-80 -translate-x-1/2 rounded-2xl border border-primary-100/60 bg-background/95 p-3 shadow-xl shadow-primary-500/10 backdrop-blur-md transition-all duration-200',
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0',
        )}
      >
        <ul className="space-y-1">
          {items.map((child, i) => (
            <li key={child.id ?? i}>
              <CMSLink
                type={child.link?.type}
                url={child.link?.url}
                reference={child.link?.reference}
                newTab={child.link?.newTab}
                appearance="inline"
                className="group block rounded-xl p-2.5 transition-colors hover:bg-accent-100"
              >
                <span className="block text-sm font-medium text-foreground transition-transform duration-200 group-hover:translate-x-1">
                  {child.link?.label}
                </span>
                {child.description && (
                  <span className="mt-1 block text-xs text-muted-foreground transition-transform duration-200 group-hover:translate-x-1">
                    {child.description}
                  </span>
                )}
              </CMSLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
