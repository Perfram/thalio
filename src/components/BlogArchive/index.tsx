import { cn } from '@/utilities/ui'
import React from 'react'
import { getTranslations } from 'next-intl/server'

import { BlogCard, type CardPostData } from '@/components/BlogCard'
import { Pagination } from '@/components/Pagination'
import { Reveal } from '@/components/Reveal'
import { SITE_PATHS } from '@/config/site'

/** Posts consumed by the featured column + side list on page 1. */
export const FEATURED_POST_COUNT = 4

export type BlogArchiveProps = {
  posts: CardPostData[]
  /** When true (blog index / page 1), render the featured + list layout above the grid. */
  showFeatured?: boolean
  currentPage?: number
  totalPages?: number
  className?: string
}

export const BlogArchive: React.FC<BlogArchiveProps> = async (props) => {
  const {
    posts,
    showFeatured = false,
    currentPage = 1,
    totalPages = 1,
    className,
  } = props

  const t = await getTranslations('blog')

  const featuredPost = showFeatured ? posts[0] : undefined
  const listPosts = showFeatured ? posts.slice(1, FEATURED_POST_COUNT) : []
  const gridPosts = showFeatured ? posts.slice(FEATURED_POST_COUNT) : posts
  const hasFeatured = Boolean(featuredPost)

  return (
    <section className={cn('bg-background pt-24 pb-16 sm:pb-20 lg:pb-24', className)}>
      <div className="container">
        <Reveal className="mb-12 text-center sm:mb-16 lg:mb-20">
          <h1 className="mb-4 text-2xl font-semibold md:text-3xl lg:text-4xl">{t('title')}</h1>
          <p className="mx-auto max-w-2xl text-xl text-muted-foreground">{t('description')}</p>
        </Reveal>

        {hasFeatured && featuredPost && (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-start">
            <Reveal delay={80}>
              <BlogCard doc={featuredPost} variant="featured" />
            </Reveal>

            {listPosts.length > 0 && (
              <div className="space-y-10">
                {listPosts.map((post, index) => (
                  <React.Fragment key={post.slug ?? index}>
                    <Reveal delay={160 + index * 90}>
                      <BlogCard doc={post} variant="list" />
                    </Reveal>
                    {index < listPosts.length - 1 && (
                      <div
                        role="separator"
                        aria-orientation="horizontal"
                        className="h-px w-full shrink-0 bg-border"
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        )}

        {gridPosts.length > 0 && (
          <div
            id="all-posts"
            className={cn(
              hasFeatured && 'mt-12 border-t border-border pt-12 sm:mt-16 sm:pt-16 lg:mt-20 lg:pt-20',
            )}
          >
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {gridPosts.map((post, index) => (
                <Reveal key={post.slug ?? index} delay={Math.min(index * 70, 280)} className="h-full">
                  <BlogCard className="h-full" doc={post} />
                </Reveal>
              ))}
            </div>
          </div>
        )}

        {!hasFeatured && gridPosts.length === 0 && (
          <p className="text-center text-muted-foreground">{t('empty')}</p>
        )}

        {totalPages > 1 && currentPage && (
          <Reveal className="mt-4" delay={160}>
            <Pagination page={currentPage} totalPages={totalPages} basePath={SITE_PATHS.blog} />
          </Reveal>
        )}
      </div>
    </section>
  )
}
