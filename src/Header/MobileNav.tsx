'use client'

import React from 'react'
import { useTranslations } from 'next-intl'

import type { Header as HeaderType } from '@/payload-types'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { CMSLink } from '@/components/Link'
import { LanguageSwitcher, type LocaleAlternates } from '@/components/LanguageSwitcher'
import { cn } from '@/utilities/ui'

export const MOBILE_NAV_ID = 'header-mobile-nav'

interface MobileNavProps {
  data: HeaderType
  open: boolean
  onNavigate: () => void
  localeAlternates: LocaleAlternates
  initialPath: string
}

export const MobileNav = React.forwardRef<HTMLDivElement, MobileNavProps>(
  ({ data, open, onNavigate, localeAlternates, initialPath }, ref) => {
    const t = useTranslations('header')
    const navItems = data?.navItems || []
    const ctaLink = data?.ctaLink

    return (
      <div
        ref={ref}
        id={MOBILE_NAV_ID}
        inert={!open}
        aria-hidden={!open}
        className={cn(
          'fixed inset-x-4 z-40 origin-top rounded-3xl border border-primary-100/60 bg-background/95 shadow-xl shadow-primary-500/10 backdrop-blur-md md:inset-x-7 lg:hidden',
          'top-[calc(var(--header-pill-h)+var(--header-inset)+var(--admin-bar-h)+var(--announcement-h))]',
          'transition-all duration-300 ease-in-out motion-reduce:transition-none motion-reduce:translate-y-0',
          open
            ? 'visible translate-y-0 opacity-100'
            : 'invisible pointer-events-none -translate-y-4 opacity-0',
        )}
      >
        <nav
          className="flex max-h-[65vh] flex-col divide-y divide-primary-100/60 overflow-y-auto p-4"
          aria-label={t('mobileNavAriaLabel')}
        >
          {navItems.map((item, i) => {
            const key = item.id ?? `nav-${i}`
            const hasChildren = (item.children?.length ?? 0) > 0

            if (hasChildren) {
              return (
                <Accordion key={key} type="single" collapsible>
                  <AccordionItem value={key} className="border-none">
                    <AccordionTrigger
                      asHeading={false}
                      className="min-h-11 px-2 text-sm font-medium text-foreground hover:no-underline"
                    >
                      {item.link?.label}
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="space-y-1 rounded-xl bg-muted/40 p-2">
                        {item.children!.map((child, j) => (
                          <li key={child.id ?? j}>
                            <CMSLink
                              type={child.link?.type}
                              url={child.link?.url}
                              reference={child.link?.reference}
                              newTab={child.link?.newTab}
                              appearance="inline"
                              onClick={onNavigate}
                              className="block min-h-11 rounded-xl px-3 py-2.5 transition-colors hover:bg-background"
                            >
                              <span className="block text-sm font-medium text-foreground">
                                {child.link?.label}
                              </span>
                              {child.description && (
                                <span className="mt-0.5 block text-xs text-muted-foreground">
                                  {child.description}
                                </span>
                              )}
                            </CMSLink>
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              )
            }

            return (
              <CMSLink
                key={key}
                {...item.link}
                appearance="inline"
                onClick={onNavigate}
                className="block min-h-11 rounded-xl px-2 py-4 text-sm font-medium text-foreground transition-colors hover:bg-muted/50 hover:text-primary"
              />
            )
          })}
        </nav>

        <div className="flex flex-col gap-4 p-4 pt-0">
          <LanguageSwitcher
            className="self-end"
            localeAlternates={localeAlternates}
            initialPath={initialPath}
          />

          {ctaLink?.label && (
            <CMSLink
              {...ctaLink}
              appearance={ctaLink.appearance || 'default'}
              size="default"
              onClick={onNavigate}
              className="w-full"
            />
          )}
        </div>
      </div>
    )
  },
)

MobileNav.displayName = 'MobileNav'
