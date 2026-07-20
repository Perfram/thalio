import React from 'react'
import { getLocale, getTranslations } from 'next-intl/server'
import { ArrowLeft } from 'lucide-react'

import type { Post } from '@/payload-types'

import { Media } from '@/components/Media'
import { Link } from '@/i18n/navigation'
import { getDocumentPath } from '@/config/site'
import { getAuthorDisplayName } from '@/utilities/formatAuthors'
import { getReadingTimeMinutes } from '@/utilities/extractHeadings'
import type { LocaleCode } from '@/i18n/locales'

type Props = {
  post: Post
}

export const PostHero: React.FC<Props> = async ({ post }) => {
  const { authors, publishedAt, title, content } = post
  const locale = (await getLocale()) as LocaleCode
  const t = await getTranslations('blog.post')
  const tAuthors = await getTranslations('authors')

  const authorDocs =
    authors?.filter(
      (author): author is Exclude<typeof author, number> => typeof author === 'object',
    ) ?? []

  const primaryAuthor = authorDocs[0]
  const readingMinutes = getReadingTimeMinutes(content)

  const publishedLabel = publishedAt
    ? new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(publishedAt))
    : null

  return (
    <div className="grid grid-cols-12 gap-6 mb-6">
      <div className="lg:col-span-9 col-span-12">
        <Link
          href="/blog"
          locale={locale}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8 w-fit"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t('back')}
        </Link>

        <h1 className="text-3xl sm:text-4xl font-medium text-foreground tracking-tight leading-tight mb-4">
          {title}
        </h1>

        <div className="flex items-center sm:gap-3 gap-1.5 text-sm text-muted-foreground mb-1 flex-wrap">
          {primaryAuthor && (
            <>
              <div className="flex items-center sm:gap-2 gap-1.5">
                <div className="size-5 rounded-full overflow-hidden shrink-0 bg-muted relative">
                  {primaryAuthor.avatar && typeof primaryAuthor.avatar === 'object' ? (
                    <Media
                      resource={primaryAuthor.avatar}
                      fill
                      htmlElement={null}
                      imgClassName="object-cover"
                      pictureClassName="absolute inset-0"
                      size="40px"
                    />
                  ) : null}
                </div>
                <p className="text-foreground">
                  {t('by')}{' '}
                  {primaryAuthor.slug ? (
                    <Link
                      className="hover:underline underline-offset-4"
                      href={getDocumentPath('authors', primaryAuthor.slug)}
                      locale={locale}
                    >
                      {getAuthorDisplayName(primaryAuthor)}
                    </Link>
                  ) : (
                    getAuthorDisplayName(primaryAuthor)
                  )}
                  {authorDocs.length > 1 && (
                    <span className="text-muted-foreground">
                      {' '}
                      {tAuthors('and')} {authorDocs.length - 1}{' '}
                      {authorDocs.length === 2 ? t('otherAuthor') : t('otherAuthors')}
                    </span>
                  )}
                </p>
              </div>
              {(publishedLabel || readingMinutes) && (
                <div className="w-1 h-1 bg-primary/20 rounded-full" aria-hidden="true" />
              )}
            </>
          )}

          {publishedAt && publishedLabel && (
            <>
              <time dateTime={publishedAt}>{publishedLabel}</time>
              {readingMinutes > 0 && (
                <div className="w-1 h-1 bg-primary/20 rounded-full" aria-hidden="true" />
              )}
            </>
          )}

          {readingMinutes > 0 && <p>{t('minRead', { minutes: readingMinutes })}</p>}
        </div>
      </div>
    </div>
  )
}
