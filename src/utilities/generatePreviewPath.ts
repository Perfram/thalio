import { PreviewSearchParams } from '@/app/(frontend)/next/preview/route'
import { PayloadRequest } from 'payload'
import { buildLocalizedPath, getDocumentPath, type RoutableCollection } from '@/config/site'
import { isSupportedLocale } from '@/i18n/locales'
import { env } from '@/lib/env'

type Props = {
  collection: RoutableCollection
  slug: string
  req: PayloadRequest
}

export const generatePreviewPath = ({ collection, slug, req }: Props) => {
  if (slug === undefined || slug === null) {
    return null
  }

  // Encode to support slugs with special characters
  const encodedSlug = encodeURIComponent(slug)

  const path = getDocumentPath(collection, encodedSlug)
  const localizedPath = isSupportedLocale(req.locale) ? buildLocalizedPath(req.locale, path) : path

  const encodedParams = new URLSearchParams({
    path: localizedPath,
    previewSecret: env.PREVIEW_SECRET || '',
  } satisfies PreviewSearchParams)

  const url = `/next/preview?${encodedParams.toString()}`

  return url
}
