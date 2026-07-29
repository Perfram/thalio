import { cn } from '@/utilities/ui'
import React from 'react'

import { CaseStudyCard, CardCaseStudyData } from '@/components/CaseStudyCard'

export type Props = {
  caseStudies: CardCaseStudyData[]
  className?: string
}

export const CaseStudyArchive: React.FC<Props> = (props) => {
  const { caseStudies, className } = props

  return (
    <div className={cn('container', className)}>
      <div className="flex flex-col gap-16 md:gap-20 lg:gap-24">
        {caseStudies?.map((result, index) => {
          if (typeof result === 'object' && result !== null) {
            return <CaseStudyCard key={result.slug ?? index} doc={result} />
          }

          return null
        })}
      </div>
    </div>
  )
}
