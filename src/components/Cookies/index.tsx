'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'

import { Link } from '@/i18n/navigation'
import { cn } from '@/utilities/ui'
import { getDocumentPath } from '@/config/site'
import { useCookieStore } from '@/store/useCookieStore'
import { Button } from '@/components/ui/button'
import { Preferences } from '@/components/Cookies/preferences'
import { Cog, Cookie } from 'lucide-react'

export function CookieConsent() {
  const { hasConsented, acceptCookies, declineCookies, preferences } = useCookieStore()
  const t = useTranslations('cookies')
  const [isOpen, setIsOpen] = useState(false)
  const [hide, setHide] = useState(false)
  const [showPreferences, setShowPreferences] = useState(false)

  const accept = () => {
    setIsOpen(false)
    setTimeout(() => {
      setHide(true)
    }, 700)
    acceptCookies({
      ...preferences,
      analytics: true,
      marketing: true,
      userData: true,
      adPersonalization: true,
      contentPersonalization: true,
    })
  }

  const decline = () => {
    setIsOpen(false)
    setTimeout(() => {
      setHide(true)
    }, 700)
    declineCookies()
  }

  const manage = () => {
    setIsOpen(false)
    setTimeout(() => {
      setHide(true)
      setShowPreferences(true)
    }, 700)
  }

  useEffect(() => {
    if (hasConsented === null) {
      setIsOpen(true)
      setHide(false)
    } else {
      setIsOpen(false)
      setHide(true)
    }
  }, [hasConsented])

  return (
    <>
      <Preferences open={showPreferences} onOpenChange={setShowPreferences} />

      <div
        role="dialog"
        aria-modal="true"
        aria-live="assertive"
        aria-labelledby="cookie-title-small"
        aria-describedby="cookie-description-small"
        className={cn(
          'fixed bottom-4 left-1/2 z-200 w-full -translate-x-1/2 transform p-4 sm:mx-0 sm:max-w-md sm:p-0',
          !isOpen
            ? 'scale-95 opacity-0 transition-[opacity,transform]'
            : 'scale-100 opacity-100 transition-[opacity,transform]',
          hide && 'hidden',
        )}
      >
        <div className="bg-background border-border m-0 rounded-lg border shadow-lg sm:m-3">
          <div className="flex items-center justify-between p-3">
            <p
              id="cookie-title-small"
              className="text-base font-medium"
              role="heading"
              aria-level={2}
            >
              {t('title')}
            </p>
            <Cookie className="h-4 w-4 sm:h-[1.2rem] sm:w-[1.2rem]" aria-hidden="true" />
          </div>
          <div className="-mt-3 space-y-1 p-3" id="cookie-description-small">
            <p className="text-muted-foreground text-left text-xs">{t('description')}</p>
            <p className="text-muted-foreground text-left text-xs">
              {t('moreInfo')}{' '}
              <Link
                href={getDocumentPath('legal', 'privacy-policy')}
                className="text-primary relative before:absolute before:bottom-0 before:left-0 before:h-px before:w-full before:origin-right before:scale-x-100 before:bg-current before:transition-transform before:duration-500 hover:before:scale-x-0"
              >
                {t('privacyPolicyLink')}
              </Link>
              .
            </p>
          </div>
          <footer className="mt-2 flex flex-col items-center gap-2 border-t p-3 sm:flex-row">
            <Button
              onClick={manage}
              variant="outline"
              size="icon"
              className="h-8 w-full cursor-pointer text-xs transition-all duration-300 sm:h-9 sm:w-9"
              aria-label={t('manageAriaLabel')}
            >
              <Cog className="h-4 w-4" />
            </Button>
            <Button
              onClick={decline}
              className="h-8 w-full flex-1 cursor-pointer text-xs transition-all duration-300 sm:h-9"
              aria-label={t('declineAriaLabel')}
            >
              {t('decline')}
            </Button>
            <Button
              onClick={accept}
              className="h-8 w-full flex-1 cursor-pointer text-xs transition-all duration-300 sm:h-9"
              aria-label={t('acceptAriaLabel')}
            >
              {t('accept')}
            </Button>
          </footer>
        </div>
      </div>
    </>
  )
}
