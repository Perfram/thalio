import React from 'react'
import type { Form as FormType } from '@payloadcms/plugin-form-builder/types'

import type { ContactBlock as ContactBlockProps } from '@/payload-types'

import { FormBlock } from '@/blocks/Form/Component'
import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'

import { ContactCardIcon } from './Icon'

type Props = ContactBlockProps & {
  className?: string
  disableInnerContainer?: boolean
}

export const ContactBlock: React.FC<Props> = ({ cards, className, form }) => {
  if (typeof form !== 'object' || !form) return null

  const hasCards = Boolean(cards?.length)

  return (
    <div className={cn('container', className)}>
      <div className={cn('grid items-start gap-8', hasCards && 'lg:grid-cols-2 lg:gap-10')}>
        {hasCards && (
          <div className="grid gap-4 sm:grid-cols-2">
            {cards?.map((card, index) => (
              <div
                key={card.id || `card-${index}`}
                className="flex h-full flex-col gap-3 rounded-2xl border border-border/60 bg-muted-50 p-6"
              >
                {card.icon && (
                  <div className="flex size-10 items-center justify-center rounded-full bg-primary-50 text-primary-900">
                    <ContactCardIcon name={card.icon} />
                  </div>
                )}
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  {card.heading}
                </h3>
                {card.description && (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {card.description}
                  </p>
                )}
                {card.link?.label && (
                  <CMSLink
                    type={card.link.type}
                    url={card.link.url}
                    reference={card.link.reference}
                    newTab={card.link.newTab}
                    label={card.link.label}
                    appearance="default"
                    className="mt-auto inline-flex w-full bg-primary-50 px-4 py-2 text-sm font-medium text-primary-900 transition-colors hover:bg-primary-100"
                  />
                )}
              </div>
            ))}
          </div>
        )}

        <FormBlock enableIntro={false} form={form as unknown as FormType} />
      </div>
    </div>
  )
}
