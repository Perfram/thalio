import React from 'react'

import { BlogCard, type CardPostData } from '@/components/BlogCard'
import { cn } from '@/utilities/ui'

export type Props = {
  posts: CardPostData[]
  className?: string
}

export const CollectionArchive: React.FC<Props> = (props) => {
  const { posts, className } = props

  return (
    <div className={cn('grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8', className)}>
      {posts?.map((result, index) => {
        if (typeof result === 'object' && result !== null) {
          return (
            <BlogCard key={result.slug ?? index} className="h-full" doc={result} showCategories />
          )
        }

        return null
      })}
    </div>
  )
}
