import { cn } from '@/utilities/ui'
import React from 'react'

import { AuthorCard, CardAuthorData } from '@/components/AuthorCard'

export type Props = {
  authors: CardAuthorData[]
  className?: string
}

export const AuthorArchive: React.FC<Props> = (props) => {
  const { authors, className } = props

  return (
    <div
      className={cn(
        'grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-12 gap-y-4 gap-x-4 lg:gap-y-8 lg:gap-x-8 xl:gap-x-8',
        className,
      )}
    >
      {authors?.map((author, index) => {
        if (typeof author === 'object' && author !== null) {
          return (
            <div className="col-span-4" key={author.slug ?? index}>
              <AuthorCard className="h-full" doc={author} />
            </div>
          )
        }

        return null
      })}
    </div>
  )
}
