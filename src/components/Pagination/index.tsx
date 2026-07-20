import {
  Pagination as PaginationComponent,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { SITE_PATHS } from '@/config/site'
import { cn } from '@/utilities/ui'
import React from 'react'

/** Page 1 lives at `basePath`; deeper pages at `basePath/page/N`. */
function pageHref(basePath: string, page: number): string {
  return page <= 1 ? basePath : `${basePath}/page/${page}`
}

export const Pagination: React.FC<{
  className?: string
  page: number
  totalPages: number
  /** Listing root path, e.g. `/blog` or `/case-studies`. Defaults to blog. */
  basePath?: string
}> = (props) => {
  const { className, page, totalPages, basePath = SITE_PATHS.blog } = props
  const hasNextPage = page < totalPages
  const hasPrevPage = page > 1

  const hasExtraPrevPages = page - 1 > 1
  const hasExtraNextPages = page + 1 < totalPages

  return (
    <div className={cn('my-12', className)}>
      <PaginationComponent>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href={hasPrevPage ? pageHref(basePath, page - 1) : undefined} />
          </PaginationItem>

          {hasExtraPrevPages && (
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
          )}

          {hasPrevPage && (
            <PaginationItem>
              <PaginationLink href={pageHref(basePath, page - 1)}>{page - 1}</PaginationLink>
            </PaginationItem>
          )}

          <PaginationItem>
            <PaginationLink href={pageHref(basePath, page)} isActive>
              {page}
            </PaginationLink>
          </PaginationItem>

          {hasNextPage && (
            <PaginationItem>
              <PaginationLink href={pageHref(basePath, page + 1)}>{page + 1}</PaginationLink>
            </PaginationItem>
          )}

          {hasExtraNextPages && (
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
          )}

          <PaginationItem>
            <PaginationNext href={hasNextPage ? pageHref(basePath, page + 1) : undefined} />
          </PaginationItem>
        </PaginationContent>
      </PaginationComponent>
    </div>
  )
}
