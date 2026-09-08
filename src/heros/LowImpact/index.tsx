import React from 'react'

import type { Page } from '@/payload-types'

import { PageHeading } from '@/components/PageLowImpactHeading'
import RichText from '@/components/RichText'

type LowImpactHeroType =
  | {
      children?: React.ReactNode
      heading?: string
      richText?: never
    }
  | (Omit<Page['hero'], 'richText'> & {
      children?: never
      richText?: Page['hero']['richText']
    })

export const LowImpactHero: React.FC<LowImpactHeroType> = ({ children, heading, richText }) => {
  if (!heading) return null

  return (
    <section className="container">
      <PageHeading heading={heading}>
        {children ||
          (richText && (
            <RichText
              data={richText}
              enableGutter={false}
              className="mx-auto max-w-2xl text-lg text-muted-foreground"
            />
          ))}
      </PageHeading>
    </section>
  )
}
