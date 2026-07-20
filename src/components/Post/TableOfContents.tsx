'use client'

import { cn } from '@/utilities/ui'
import { useEffect, useState } from 'react'

import type { TocHeading } from '@/utilities/extractHeadings'

type Props = {
  headings: TocHeading[]
  title: string
}

export const TableOfContents: React.FC<Props> = ({ headings, title }) => {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '')

  useEffect(() => {
    if (headings.length === 0) return

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)

        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id)
        }
      },
      {
        rootMargin: '-20% 0px -65% 0px',
        threshold: [0, 1],
      },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [headings])

  if (headings.length === 0) return null

  return (
    <div className="border border-border rounded-xl p-5 flex flex-col gap-3">
      <p className="text-base font-medium text-foreground">{title}</p>
      <nav
        aria-label={title}
        className="flex max-h-48 flex-col gap-2.5 overflow-y-auto overscroll-contain pr-1 [scrollbar-width:thin]"
      >
        {headings.map((heading) => (
          <a
            key={heading.id}
            href={`#${heading.id}`}
            className={cn(
              'text-base transition-colors hover:text-foreground hover:font-medium',
              heading.level > 2 && 'pl-3 text-sm',
              activeId === heading.id
                ? 'text-foreground font-medium'
                : 'text-muted-foreground',
            )}
          >
            {heading.text}
          </a>
        ))}
      </nav>
    </div>
  )
}
