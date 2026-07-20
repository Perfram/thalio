import React from 'react'
import { getTranslations } from 'next-intl/server'

import type { CaseStudy } from '@/payload-types'

import { Media } from '@/components/Media'

export const CaseStudyHero: React.FC<{
  caseStudy: CaseStudy
}> = async ({ caseStudy }) => {
  const { centerType, customerName, heroImage, location, title } = caseStudy
  const t = await getTranslations('caseStudies')

  return (
    <div className="relative -mt-[10.4rem] flex items-end">
      <div className="container z-10 relative lg:grid lg:grid-cols-[1fr_48rem_1fr] text-white pb-8">
        <div className="col-start-1 col-span-1 md:col-start-2 md:col-span-2">
          {(centerType || location) && (
            <div className="uppercase text-sm mb-6">
              {centerType && t(`centerType.${centerType}`)}
              {centerType && location && <>, &nbsp;</>}
              {location}
            </div>
          )}

          <h1 className="mb-6 text-3xl md:text-5xl lg:text-6xl">{title}</h1>

          {customerName && (
            <div className="flex flex-col gap-1">
              <p className="text-sm">{t('customer')}</p>
              <p>{customerName}</p>
            </div>
          )}
        </div>
      </div>
      <div className="min-h-[80vh] select-none">
        {heroImage && typeof heroImage !== 'string' && (
          <Media fill priority imgClassName="-z-10 object-cover" resource={heroImage} />
        )}
        <div className="absolute pointer-events-none left-0 bottom-0 w-full h-1/2 bg-linear-to-t from-black to-transparent" />
      </div>
    </div>
  )
}
