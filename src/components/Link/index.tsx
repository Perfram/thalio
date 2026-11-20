import { Button, type ButtonProps } from '@/components/ui/button'
import { cn } from '@/utilities/ui'
import { Link } from '@/i18n/navigation'
import React from 'react'

import type { Author, CaseStudy, Legal, Page, Post } from '@/payload-types'
import { getDocumentPath } from '@/config/site'
import { isExternalHref, stripLocalePrefix } from '@/utilities/href'

type CMSLinkType = {
  appearance?: 'inline' | ButtonProps['variant']
  children?: React.ReactNode
  className?: string
  label?: string | null
  newTab?: boolean | null
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
  reference?: {
    relationTo: 'pages' | 'posts' | 'case-studies' | 'authors' | 'legal'
    value: Page | Post | CaseStudy | Author | Legal | string | number
  } | null
  size?: ButtonProps['size'] | null
  type?: 'custom' | 'reference' | null
  url?: string | null
}

export const CMSLink: React.FC<CMSLinkType> = (props) => {
  const {
    type,
    appearance = 'inline',
    children,
    className,
    label,
    newTab,
    onClick,
    reference,
    size: sizeFromProps,
    url,
  } = props

  // Reference links: unprefixed path from the document slug — next-intl Link
  // adds the active locale prefix. Custom URLs: editors enter the path they
  // want *without* a locale prefix; next-intl prefixes relative paths.
  // Absolute URLs (https://, mailto:, tel:, …) skip locale prefixing entirely.
  // Prefixed paths pasted by mistake (`/es/...`) are stripped first.
  let href: string | null | undefined =
    type === 'reference' && typeof reference?.value === 'object' && reference.value.slug
      ? getDocumentPath(reference.relationTo, reference.value.slug)
      : url

  if (href && !isExternalHref(href)) {
    href = stripLocalePrefix(href)
  }

  if (!href) return null

  const size = appearance === 'link' ? 'clear' : sizeFromProps
  const newTabProps = newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {}
  const external = isExternalHref(href)

  /* Ensure we don't break any styles set by richText */
  if (appearance === 'inline') {
    if (external) {
      return (
        <a className={cn(className)} href={href} onClick={onClick} {...newTabProps}>
          {label && label}
          {children && children}
        </a>
      )
    }

    return (
      <Link className={cn(className)} href={href} onClick={onClick} {...newTabProps}>
        {label && label}
        {children && children}
      </Link>
    )
  }

  return (
    <Button asChild className={className} size={size} variant={appearance}>
      {external ? (
        <a href={href} onClick={onClick} {...newTabProps}>
          {label && label}
          {children && children}
        </a>
      ) : (
        <Link href={href} onClick={onClick} {...newTabProps}>
          {label && label}
          {children && children}
        </Link>
      )}
    </Button>
  )
}
