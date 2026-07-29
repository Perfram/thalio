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

interface MobileNavProps {
  data: HeaderType
  open: boolean
  onNavigate: () => void
  localeAlternates: LocaleAlternates
  initialPath: string
}

export const MobileNav: React.FC<MobileNavProps> = ({
  data,
  open,
  onNavigate,
  localeAlternates,
  initialPath,
}) => {
  const t = useTranslations('header')
  const navItems = data?.navItems || []
  const ctaLink = data?.ctaLink

  return (
    <div
      aria-hidden={!open}
      className={cn(
        'fixed inset-x-4 md:inset-x-7 top-[calc(4.5rem+1rem+var(--admin-bar-h)+var(--announcement-h))] z-40 origin-top rounded-3xl border border-primary-100/60 bg-background/95 shadow-xl shadow-primary-500/10 backdrop-blur-md transition-all duration-300 ease-in-out md:top-[calc(4.5rem+1.5rem+var(--admin-bar-h)+var(--announcement-h))] lg:hidden',
        open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-4 opacity-0',
      )}
      onClickCapture={(event) => {
        if ((event.target as HTMLElement).closest('a')) onNavigate()
      }}
    >
      <nav
        className="flex max-h-[65vh] flex-col overflow-y-auto p-4 divide-y divide-primary-100/60"
        aria-label={t('mobileNavAriaLabel')}
      >
        {navItems.map((item, i) => {
          const hasChildren = (item.children?.length ?? 0) > 0

          if (hasChildren) {
            return (
              <Accordion key={i} type="single" collapsible>
                <AccordionItem value={`item-${i}`} className="border-none">
                  <AccordionTrigger
                    asHeading={false}
                    className="px-2 text-sm font-medium text-foreground hover:no-underline"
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
                            className="block rounded-xl p-2 transition-colors hover:bg-background"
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
              key={i}
              {...item.link}
              appearance="inline"
              className="block rounded-xl px-2 py-4 text-sm font-medium text-foreground transition-colors hover:bg-muted/50 hover:text-primary"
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
            className="w-full"
          />
        )}
      </div>
    </div>
  )
}
