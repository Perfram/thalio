import React from 'react'
import { getTranslations } from 'next-intl/server'

import type { MentionsBlock as MentionsBlockProps } from '@/payload-types'

import { cn } from '@/utilities/ui'

type Props = MentionsBlockProps & {
  className?: string
  disableInnerContainer?: boolean
}

export const MentionsBlock: React.FC<Props> = async ({ className, heading, items }) => {
  const t = await getTranslations('mentions')

  if (!items?.length) return null

  return (
    <div className="container space-y-10 lg:space-y-12">
      <h2 className="max-w-xl text-3xl leading-none font-semibold tracking-tight md:text-5xl">
        {heading || t('heading')}
      </h2>

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse">
          <thead>
            <tr className="h-12 border-b border-border text-left text-sm text-muted-foreground">
              <th className="pr-6 font-semibold text-foreground/80">{t('columns.mention')}</th>
              <th className="pr-6 font-semibold text-foreground/80">{t('columns.description')}</th>
              <th className="text-right font-semibold text-foreground/80">{t('columns.year')}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => {
              const key = item.id || `mention-${index}`
              const nameContent = item.url ? (
                <a
                  href={item.url}
                  className="transition-colors hover:text-foreground hover:underline"
                  title={item.name}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {item.name}
                </a>
              ) : (
                item.name
              )

              return (
                <tr
                  key={key}
                  className="h-20 border-b border-border text-left text-sm text-muted-foreground"
                >
                  <td className="pr-6 py-5 text-lg font-light tracking-tight text-foreground lg:text-xl">
                    {nameContent}
                  </td>
                  <td className="pr-6 py-5 leading-relaxed">{item.description}</td>
                  <td className="py-5 text-right tabular-nums text-foreground">{item.year}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
