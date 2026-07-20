'use client'

import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useTranslations } from 'next-intl'

import type { FAQBlock as FAQBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { cn } from '@/utilities/ui'

type Props = FAQBlockProps & {
  className?: string
  disableInnerContainer?: boolean
}

export const FAQBlockClient: React.FC<Props> = ({ className, contact, heading, items }) => {
  const defaultOpen = items?.[0]?.id ? items[0].id : items?.[0] ? 'item-0' : undefined
  const t = useTranslations('faq')

  return (
    <div className={cn('-my-16 py-32', className)}>
      <div className="container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5 lg:gap-12 xl:grid-cols-12 xl:gap-16">
          <div className="flex flex-col justify-between lg:col-span-2 xl:col-span-4">
            <div>
              {(contact?.name || contact?.avatar) && (
                <div className="mb-8 flex items-start gap-3 sm:gap-4 lg:mb-12">
                  {contact.avatar && typeof contact.avatar === 'object' && (
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl sm:h-16 sm:w-16">
                      <Media
                        resource={contact.avatar}
                        fill
                        imgClassName="object-cover"
                        alt={contact.name || t('contactAlt')}
                      />
                    </div>
                  )}
                  {(contact.name || contact.role) && (
                    <div className="min-w-0">
                      {contact.name && (
                        <h2 className="mb-1 text-lg leading-tight font-semibold sm:text-xl">
                          {contact.name}
                        </h2>
                      )}
                      {contact.role && (
                        <p className="text-sm text-muted-foreground sm:text-base">{contact.role}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {(contact?.heading || contact?.description) && (
                <div className="space-y-4 lg:space-y-6">
                  {contact.heading && (
                    <h3 className="text-lg leading-tight font-semibold sm:text-xl">
                      {contact.heading}
                    </h3>
                  )}
                  {contact.description && (
                    <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {contact.description}
                    </p>
                  )}
                </div>
              )}
            </div>

            {contact?.link && (
              <div className="py-4">
                <CMSLink
                  type={contact.link.type}
                  url={contact.link.url}
                  reference={contact.link.reference}
                  newTab={contact.link.newTab}
                  appearance="inline"
                  className="group inline-flex h-auto items-center p-0 text-start text-base font-medium sm:text-xl"
                >
                  <span className="border-b-2 border-border pb-0.5 transition-colors group-hover:border-foreground">
                    {contact.link.label || t('contactUs')}
                  </span>
                  <ArrowUpRight
                    className="ml-1 h-6 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </CMSLink>
              </div>
            )}
          </div>

          <div className="lg:col-span-3 xl:col-span-8">
            <div className="mb-8 md:text-center lg:mb-16 lg:text-left">
              <h2 className="text-4xl leading-none font-medium tracking-tight sm:text-6xl">
                {heading || t('heading')}
              </h2>
            </div>

            {items && items.length > 0 && (
              <Accordion type="single" collapsible defaultValue={defaultOpen} className="w-full">
                {items.map((item, index) => {
                  const value = item.id || `item-${index}`

                  return (
                    <AccordionItem
                      key={value}
                      value={value}
                      className="border-0 border-b border-border"
                    >
                      <AccordionTrigger className="items-start py-6 text-left text-lg font-semibold hover:no-underline sm:text-xl lg:text-xl [&>svg]:mt-1 [&>svg]:text-muted-foreground">
                        <span className="pr-4">{item.question}</span>
                      </AccordionTrigger>
                      <AccordionContent className="pr-8 pb-6 text-base leading-relaxed text-muted-foreground sm:text-base8">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  )
                })}
              </Accordion>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
