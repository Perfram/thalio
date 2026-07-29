import { cn } from '@/utilities/ui'
import React from 'react'
import { getLocale, getTranslations } from 'next-intl/server'

import { BlogCard, type CardPostData } from '@/components/BlogCard'
import { JsonLd } from '@/components/JsonLd'
import { PageHeading } from '@/components/PageLowImpactHeading'
import { Pagination } from '@/components/Pagination'
import { POSTS_PER_PAGE, SITE_PATHS, buildLocalizedPath, getDocumentPath } from '@/config/site'
import { getServerSideURL } from '@/utilities/getURL'
import type { LocaleCode } from '@/i18n/locales'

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
  const { posts, showFeatured = false, currentPage = 1, totalPages = 1, className } = props

  const t = await getTranslations('blog')
  const locale = (await getLocale()) as LocaleCode
  const siteUrl = getServerSideURL()

  const featuredPost = showFeatured ? posts[0] : undefined
  const listPosts = showFeatured ? posts.slice(1, FEATURED_POST_COUNT) : []
  const gridPosts = showFeatured ? posts.slice(FEATURED_POST_COUNT) : posts
  const hasFeatured = Boolean(featuredPost)
  const isPaginated = currentPage > 1
  const heading = isPaginated ? t('pageTitle', { pageNumber: currentPage }) : t('title')
  const description = isPaginated
    ? t('pageDescription', { pageNumber: currentPage })
    : t('description')

  const pagePath = isPaginated ? `${SITE_PATHS.blog}/page/${currentPage}` : SITE_PATHS.blog
  const localizedPath = buildLocalizedPath(locale, pagePath)
  const absoluteUrl = `${siteUrl}${localizedPath}`
  const localizedBlogUrl = buildLocalizedPath(locale, SITE_PATHS.blog)
  const positionOffset = (currentPage - 1) * POSTS_PER_PAGE

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: heading,
    description,
    url: absoluteUrl,
    isPartOf: {
      '@type': 'WebSite',
      url: siteUrl,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: posts.length,
      itemListElement: posts.map((post, index) => ({
        '@type': 'ListItem',
        position: positionOffset + index + 1,
        url: `${siteUrl}${buildLocalizedPath(locale, getDocumentPath('posts', post.slug))}`,
        name: post.title,
      })),
    },
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t('breadcrumbHome'), item: siteUrl },
      {
        '@type': 'ListItem',
        position: 2,
        name: t('breadcrumbBlog'),
        item: `${siteUrl}${localizedBlogUrl}`,
      },
      ...(isPaginated
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: heading,
              item: absoluteUrl,
            },
          ]
        : []),
    ],
  }

  return (
    <>
      <section className="container pt-16">
        <PageHeading heading={heading} description={description} />
      </section>
      <section className={cn('container', className)}>
        <JsonLd schema={collectionSchema} />
        <JsonLd schema={breadcrumbSchema} />

        {hasFeatured && featuredPost && (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-start">
            <BlogCard doc={featuredPost} variant="featured" />

            {listPosts.length > 0 && (
              <div className="space-y-10">
                {listPosts.map((post, index) => (
                  <React.Fragment key={post.slug ?? index}>
                    <BlogCard doc={post} variant="list" />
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
              hasFeatured &&
                'mt-12 border-t border-border pt-12 sm:mt-16 sm:pt-16 lg:mt-20 lg:pt-20',
            )}
          >
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {gridPosts.map((post, index) => (
                <BlogCard key={post.slug ?? index} className="h-full" doc={post} />
              ))}
            </div>
          </div>
        )}

        {!hasFeatured && gridPosts.length === 0 && (
          <p className="text-center text-muted-foreground">{t('empty')}</p>
        )}

        {totalPages > 1 && currentPage && (
          <div className="mt-4">
            <Pagination page={currentPage} totalPages={totalPages} basePath={SITE_PATHS.blog} />
          </div>
        )}
      </section>
    </>
  )
}
