import { cn } from '@/utilities/ui'
import { getLocale, getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import React from 'react'

import type { Author, Post } from '@/payload-types'

import { Media } from '@/components/Media'
import { getDocumentPath } from '@/config/site'
import { getAuthorDisplayName } from '@/utilities/formatAuthors'
import type { LocaleCode } from '@/i18n/locales'

export type CardPostData = Pick<
  Post,
  'slug' | 'categories' | 'meta' | 'title' | 'publishedAt' | 'authors' | 'heroImage'
>

type BlogCardVariant = 'default' | 'featured' | 'list'

type Props = {
  className?: string
  doc?: CardPostData
  variant?: BlogCardVariant
  title?: string
  showCategories?: boolean
}

function getPrimaryAuthor(authors: CardPostData['authors']): Author | null {
  if (!authors?.length) return null
  const author = authors.find((entry): entry is Author => typeof entry === 'object' && entry !== null)
  return author ?? null
}

function getPostImage(doc: CardPostData) {
  const hero = doc.heroImage
  const metaImage = doc.meta?.image
  if (hero && typeof hero === 'object') return hero
  if (metaImage && typeof metaImage === 'object') return metaImage
  return null
}

function formatPublishedAt(publishedAt: string | null | undefined, locale: LocaleCode) {
  if (!publishedAt) return null
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(publishedAt))
}

function CategoryBadges({
  categories,
  untitledLabel,
}: {
  categories: CardPostData['categories']
  untitledLabel: string
}) {
  if (!categories?.length) return null

  return (
    <div className="flex flex-wrap gap-2" aria-hidden="true">
      {categories.map((category, index) => {
        if (typeof category !== 'object' || category === null) return null
        return (
          <span
            key={category.id ?? index}
            className="inline-flex h-7 items-center rounded-full bg-muted px-2.5 text-sm text-foreground"
          >
            {category.title || untitledLabel}
          </span>
        )
      })}
    </div>
  )
}

function MetaByline({
  authorName,
  publishedAt,
  publishedLabel,
  authorClassName,
  className,
}: {
  authorName: string | null
  publishedAt: string | null | undefined
  publishedLabel: string | null
  authorClassName?: string
  className?: string
}) {
  if (!authorName && !publishedLabel) return null

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)} aria-hidden="true">
      {authorName && <span className={authorClassName}>{authorName}</span>}
      {authorName && publishedAt && publishedLabel && (
        <span className="size-1 shrink-0 rounded-full bg-primary/20" aria-hidden="true" />
      )}
      {publishedAt && publishedLabel && (
        <time className="text-muted-foreground" dateTime={publishedAt}>
          {publishedLabel}
        </time>
      )}
    </div>
  )
}

const cardLinkClassName =
  'rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:outline-1'

export async function BlogCard(props: Props) {
  const { className, doc, variant = 'default', title: titleFromProps, showCategories = true } =
    props

  if (!doc) return null

  const t = await getTranslations('common')
  const locale = (await getLocale()) as LocaleCode

  const { slug, categories, title, publishedAt, authors } = doc
  const titleToUse = titleFromProps || title
  const href = getDocumentPath('posts', slug)
  const image = getPostImage(doc)
  const primaryAuthor = getPrimaryAuthor(authors)
  const authorName = primaryAuthor ? getAuthorDisplayName(primaryAuthor) : null
  const publishedLabel = formatPublishedAt(publishedAt, locale)
  const linkLabel = titleToUse || href

  if (variant === 'featured') {
    return (
      <article className={cn('group/card', className)}>
        <Link href={href} aria-label={linkLabel} className={cn('flex flex-col gap-6', cardLinkClassName)}>
          <div className="relative aspect-16/10 w-full overflow-hidden rounded-lg bg-muted">
            {image ? (
              <Media
                resource={image}
                fill
                alt=""
                imgClassName="object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
                size="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="flex h-full min-h-48 items-center justify-center text-sm text-muted-foreground">
                {t('noImage')}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <MetaByline
              authorName={authorName}
              publishedAt={publishedAt}
              publishedLabel={publishedLabel}
              authorClassName="font-semibold"
              className="py-1 text-base"
            />

            {titleToUse && (
              <h2 className="text-3xl font-medium tracking-tight transition-colors duration-200 group-hover/card:text-primary">
                {titleToUse}
              </h2>
            )}
          </div>

          {primaryAuthor && (
            <div className="mt-auto flex items-center gap-2 pt-2" aria-hidden="true">
              <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-muted">
                {primaryAuthor.avatar && typeof primaryAuthor.avatar === 'object' ? (
                  <Media
                    resource={primaryAuthor.avatar}
                    fill
                    alt=""
                    htmlElement={null}
                    imgClassName="object-cover"
                    pictureClassName="absolute inset-0"
                    size="80px"
                  />
                ) : null}
              </span>
              <span className="flex flex-col">
                <span className="text-base font-medium">{authorName}</span>
                {primaryAuthor.profession && (
                  <span className="text-xs text-muted-foreground">{primaryAuthor.profession}</span>
                )}
              </span>
            </div>
          )}
        </Link>
      </article>
    )
  }

  if (variant === 'list') {
    return (
      <article className={cn('group/card', className)}>
        <Link
          href={href}
          aria-label={linkLabel}
          className={cn('flex items-center justify-between gap-6 max-sm:flex-wrap', cardLinkClassName)}
        >
          <div className="min-w-0 flex-1">
            <MetaByline
              authorName={authorName}
              publishedAt={publishedAt}
              publishedLabel={publishedLabel}
              authorClassName="font-medium"
              className="mb-1.5 py-1"
            />
            {titleToUse && (
              <h2 className="mb-5 text-xl font-medium transition-colors duration-200 group-hover/card:text-primary">
                {titleToUse}
              </h2>
            )}
            {showCategories && (
              <CategoryBadges categories={categories} untitledLabel={t('untitledCategory')} />
            )}
          </div>
          <div className="relative h-36 w-40 shrink-0 overflow-hidden rounded-lg bg-muted">
            {image ? (
              <Media
                resource={image}
                fill
                alt=""
                imgClassName="object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
                size="168px"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                {t('noImage')}
              </div>
            )}
          </div>
        </Link>
      </article>
    )
  }

  return (
    <article className={cn('group/card h-full', className)}>
      <Link
        href={href}
        aria-label={linkLabel}
        className={cn('flex h-full flex-col overflow-hidden bg-background', cardLinkClassName)}
      >
        <div className="relative aspect-16/10 w-full overflow-hidden rounded-lg bg-muted">
          {image ? (
            <Media
              resource={image}
              fill
              alt=""
              imgClassName="object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
              size="33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              {t('noImage')}
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-3 p-4">
          <MetaByline
            authorName={authorName}
            publishedAt={publishedAt}
            publishedLabel={publishedLabel}
            authorClassName="font-medium"
            className="text-sm"
          />
          {titleToUse && (
            <h2 className="text-xl font-medium tracking-tight transition-colors duration-200 group-hover/card:text-primary">
              {titleToUse}
            </h2>
          )}
          {showCategories && (
            <div className="mt-auto pt-1">
              <CategoryBadges categories={categories} untitledLabel={t('untitledCategory')} />
            </div>
          )}
        </div>
      </Link>
    </article>
  )
}
