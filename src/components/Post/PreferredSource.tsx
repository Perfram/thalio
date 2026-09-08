'use client'

import { Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/utilities/ui'
import { getPreferredSourceApi } from '@/utilities/preferredSource'

type Props = {
  siteName: string
  locale: string
  deeplinkUrl: string
  className?: string
}

export const PreferredSource: React.FC<Props> = ({
  siteName,
  locale,
  deeplinkUrl,
  className,
}) => {
  const t = useTranslations('blog.post.preferredSource')
  const rootRef = useRef<HTMLElement>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const node = rootRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void getPreferredSourceApi({ theme: 'light', lang: locale }).catch(() => undefined)
          observer.disconnect()
        }
      },
      { rootMargin: '240px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [locale])

  const handleClick = async () => {
    setIsLoading(true)
    try {
      const api = await getPreferredSourceApi({ theme: 'light', lang: locale })
      api.addPreferredSource({ theme: 'light', language: locale })
      setIsLoading(false)
    } catch {
      window.location.assign(deeplinkUrl)
    }
  }

  return (
    <section
      ref={rootRef}
      className={cn(
        'relative overflow-hidden rounded-xl border border-primary-100 bg-primary-50/70 p-5 shadow-sm',
        className,
      )}
      aria-labelledby="preferred-source-title"
    >
      <div aria-hidden className="absolute inset-x-0 top-0 flex h-1">
        <span className="flex-1 bg-[#4285F4]" />
        <span className="flex-1 bg-[#EA4335]" />
        <span className="flex-1 bg-[#FBBC05]" />
        <span className="flex-1 bg-[#34A853]" />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex min-w-0 items-start gap-3">
          <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-background shadow-sm ring-1 ring-border">
            <GoogleG />
          </div>
          <div className="min-w-0">
            <h2
              id="preferred-source-title"
              className="text-base font-medium tracking-tight text-foreground"
            >
              {t('title', { siteName })}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {t('description', { siteName })}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="default"
          className="w-full shrink-0 px-6 sm:w-auto"
          disabled={isLoading}
          aria-busy={isLoading}
          aria-label={t('ariaLabel', { siteName })}
          onClick={handleClick}
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" />
              {t('loading')}
            </>
          ) : (
            t('cta', { siteName })
          )}
        </Button>
      </div>
    </section>
  )
}

function GoogleG() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}
