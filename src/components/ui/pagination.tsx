import type { ButtonProps } from '@/components/ui/button'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/utilities/ui'
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import * as React from 'react'

const Pagination = ({ className, ...props }: React.ComponentProps<'nav'>) => {
  const t = useTranslations('pagination')
  return (
    <nav
      aria-label={t('ariaLabel')}
      className={cn('mx-auto flex w-full justify-center', className)}
      role="navigation"
      {...props}
    />
  )
}

const PaginationContent: React.FC<
  { ref?: React.Ref<HTMLUListElement> } & React.HTMLAttributes<HTMLUListElement>
> = ({ className, ref, ...props }) => (
  <ul className={cn('flex flex-row items-center gap-1', className)} ref={ref} {...props} />
)

const PaginationItem: React.FC<
  { ref?: React.Ref<HTMLLIElement> } & React.HTMLAttributes<HTMLLIElement>
> = ({ className, ref, ...props }) => <li className={cn('', className)} ref={ref} {...props} />

type PaginationLinkProps = {
  isActive?: boolean
  href?: string
} & Pick<ButtonProps, 'size'> &
  Omit<React.ComponentProps<'a'>, 'href'>

const PaginationLink = ({
  className,
  isActive,
  size = 'icon',
  href,
  ...props
}: PaginationLinkProps) => {
  const classes = cn(
    buttonVariants({
      size,
      variant: isActive ? 'outline' : 'ghost',
    }),
    className,
  )

  if (!href) {
    return (
      <span
        aria-current={isActive ? 'page' : undefined}
        aria-disabled={!isActive ? true : undefined}
        className={cn(classes, !isActive && 'pointer-events-none opacity-50')}
        {...props}
      />
    )
  }

  return (
    <Link
      aria-current={isActive ? 'page' : undefined}
      className={classes}
      href={href}
      {...props}
    />
  )
}

const PaginationPrevious = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => {
  const t = useTranslations('pagination')
  return (
    <PaginationLink
      aria-label={t('previousAriaLabel')}
      className={cn('gap-1 pl-2.5', className)}
      size="default"
      {...props}
    >
      <ChevronLeft className="h-4 w-4" />
      <span>{t('previous')}</span>
    </PaginationLink>
  )
}

const PaginationNext = ({ className, ...props }: React.ComponentProps<typeof PaginationLink>) => {
  const t = useTranslations('pagination')
  return (
    <PaginationLink
      aria-label={t('nextAriaLabel')}
      className={cn('gap-1 pr-2.5', className)}
      size="default"
      {...props}
    >
      <span>{t('next')}</span>
      <ChevronRight className="h-4 w-4" />
    </PaginationLink>
  )
}

const PaginationEllipsis = ({ className, ...props }: React.ComponentProps<'span'>) => {
  const t = useTranslations('pagination')
  return (
    <span
      aria-hidden
      className={cn('flex h-9 w-9 items-center justify-center', className)}
      {...props}
    >
      <MoreHorizontal className="h-4 w-4" />
      <span className="sr-only">{t('morePages')}</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
