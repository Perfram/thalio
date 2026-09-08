'use client'

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import type { StepsBlock as StepsBlockProps } from '@/payload-types'

import { usePrefersReducedMotion } from '@/utilities/usePrefersReducedMotion'
import { cn } from '@/utilities/ui'

type Props = StepsBlockProps & {
  className?: string
  disableInnerContainer?: boolean
}

type Point = { x: number; y: number }

const FILL_MS = 10000
const HOLD_MS = 1800
const LINE_THICKNESS = 2

export const StepsBlock: React.FC<Props> = ({ className, description, heading, steps }) => {
  const items = steps ?? []
  const count = items.length
  const prefersReducedMotion = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const markerRefs = useRef<Array<HTMLDivElement | null>>([])
  const [inView, setInView] = useState(false)
  const [progress, setProgress] = useState(0)
  const [points, setPoints] = useState<Point[]>([])

  const measure = useCallback(() => {
    const list = listRef.current
    if (!list) return

    const origin = list.getBoundingClientRect()
    setPoints(
      markerRefs.current.slice(0, count).map((el) => {
        if (!el) return { x: 0, y: 0 }
        const rect = el.getBoundingClientRect()
        return {
          x: rect.left + rect.width / 2 - origin.left,
          y: rect.top + rect.height / 2 - origin.top,
        }
      }),
    )
  }, [count])

  useLayoutEffect(() => {
    measure()

    const list = listRef.current
    if (!list) return

    const observer = new ResizeObserver(measure)
    observer.observe(list)
    for (const child of list.children) observer.observe(child)
    window.addEventListener('resize', measure)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure, items])

  useEffect(() => {
    const node = rootRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.25 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (prefersReducedMotion) {
      setProgress(1)
      return
    }

    if (!inView || count < 2) return

    let frame = 0
    let start = 0

    const tick = (now: number) => {
      if (!start) start = now
      const elapsed = (now - start) % (FILL_MS + HOLD_MS)
      setProgress(elapsed >= FILL_MS ? 1 : elapsed / FILL_MS)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [count, inView, prefersReducedMotion])

  if (!count) return null

  const first = points[0]
  const last = points[count - 1]
  const vertical = Boolean(first && last && last.y - first.y > last.x - first.x)
  const span = first && last ? (vertical ? last.y - first.y : last.x - first.x) : 0
  const reached = first ? (vertical ? first.y : first.x) + span * progress : 0

  return (
    <div className={cn('container', className)} ref={rootRef}>
      <div className="mx-auto mb-12 max-w-3xl space-y-4 text-center lg:mb-24">
        <h2 className="text-2xl leading-none font-medium tracking-tight md:text-4xl">{heading}</h2>
        {description && (
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {description}
          </p>
        )}
      </div>

      <ol
        ref={listRef}
        className="relative grid grid-cols-1 gap-10 md:grid-cols-[repeat(var(--step-count),minmax(0,1fr))]"
        style={{ ['--step-count' as string]: count }}
      >
        {count > 1 && first && last && span > 0 && (
          <>
            <div
              aria-hidden
              className="absolute bg-accent-100"
              style={
                vertical
                  ? {
                      left: first.x - LINE_THICKNESS / 2,
                      top: first.y,
                      width: LINE_THICKNESS,
                      height: span,
                    }
                  : {
                      left: first.x,
                      top: first.y - LINE_THICKNESS / 2,
                      width: span,
                      height: LINE_THICKNESS,
                    }
              }
            />
            <div
              aria-hidden
              className="absolute bg-accent"
              style={
                vertical
                  ? {
                      left: first.x - LINE_THICKNESS / 2,
                      top: first.y,
                      width: LINE_THICKNESS,
                      height: span * progress,
                    }
                  : {
                      left: first.x,
                      top: first.y - LINE_THICKNESS / 2,
                      width: span * progress,
                      height: LINE_THICKNESS,
                    }
              }
            />
          </>
        )}

        {items.map((step, index) => {
          const point = points[index]
          const active = point
            ? vertical
              ? point.y <= reached + 0.5
              : point.x <= reached + 0.5
            : index === 0

          return (
            <li key={step.id || `step-${index}`} className="relative flex gap-4 md:flex-col">
              <div
                ref={(el) => {
                  markerRefs.current[index] = el
                }}
                className={cn(
                  'relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-500',
                  active ? 'bg-accent text-primary' : 'bg-accent-100 text-accent-600',
                )}
              >
                {index + 1}
              </div>
              <div className="space-y-2 pt-1 md:pt-4">
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  {step.title}
                </h3>
                {step.description && (
                  <p className="leading-relaxed text-muted-foreground">{step.description}</p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
