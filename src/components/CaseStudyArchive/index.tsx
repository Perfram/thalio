import { cn } from '@/utilities/ui'
import React from 'react'

import { CaseStudyCard, CardCaseStudyData } from '@/components/CaseStudyCard'

export type Props = {
  caseStudies: CardCaseStudyData[]
}

export const CaseStudyArchive: React.FC<Props> = (props) => {
  const { caseStudies } = props

  return (
    <div className={cn('container')}>
      <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-12 gap-y-4 gap-x-4 lg:gap-y-8 lg:gap-x-8 xl:gap-x-8">
        {caseStudies?.map((result, index) => {
          if (typeof result === 'object' && result !== null) {
            return (
              <div className="col-span-4" key={result.slug ?? index}>
                <CaseStudyCard className="h-full" doc={result} />
              </div>
            )
          }

          return null
        })}
      </div>
    </div>
  )
}
