import React from 'react'
import Image from 'next/image'

import { cn } from '@/utilities/ui'

type PageHeadingProps = {
  heading: string
  description?: string
  children?: React.ReactNode
  className?: string
}

export const PageHeading: React.FC<PageHeadingProps> = ({
  heading,
  description,
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'relative mx-auto mb-12 max-w-3xl px-10 text-center sm:mb-16 sm:px-14 lg:mb-20 lg:px-16',
        className,
      )}
    >
      <Image
        src="/images/thalio-fish-1.png"
        alt=""
        width={205}
        height={309}
        aria-hidden
        className="pointer-events-none absolute -left-2 -top-6 w-14 select-none motion-safe:animate-ocean-surface sm:-left-6 sm:-top-8 sm:w-16 md:w-20 lg:-left-10 lg:w-24"
      />
      <Image
        src="/images/thalio-fish-2.png"
        alt=""
        width={427}
        height={296}
        aria-hidden
        className="pointer-events-none absolute -bottom-4 -right-2 w-20 select-none motion-safe:animate-ocean-surface sm:-bottom-6 sm:-right-6 sm:w-24 md:w-28 lg:-right-10 lg:w-32 [animation-delay:1s]"
      />

      <h1 className="mb-4 text-3xl font-semibold md:text-3xl lg:text-4xl">{heading}</h1>

      {description && (
        <p className="mx-auto max-w-2xl text-xl text-muted-foreground">{description}</p>
      )}

      {children}
    </div>
  )
}
