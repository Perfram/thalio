'use client'

import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { getDocumentPath } from '@/config/site'
import { useCookieStore } from '@/store/useCookieStore'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'

export function Preferences({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { preferences, setPreference, acceptCookies, declineCookies } = useCookieStore()
  const t = useTranslations('cookies.preferences')

  return (
    <Dialog open={open} onOpenChange={onOpenChange} modal={true}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
        </DialogHeader>
        <div className="text-muted-foreground space-y-3 text-sm">
          <div className="flex flex-row items-center justify-between gap-2">
            <div>
              <p className="text-foreground font-semibold">{t('function.title')}</p>
              <p className="text-xs">{t('function.description')}</p>
            </div>
            <Switch
              id="functional"
              checked={preferences.functional}
              disabled
              aria-label={t('function.ariaLabel')}
            />
          </div>
          <div className="flex flex-row items-center justify-between gap-2">
            <div>
              <p className="text-foreground font-semibold">{t('security.title')}</p>
              <p className="text-xs">{t('security.description')}</p>
            </div>
            <Switch
              id="security"
              checked={preferences.security}
              disabled
              aria-label={t('security.ariaLabel')}
            />
          </div>
          <div className="flex flex-row items-center justify-between gap-2">
            <div>
              <p className="text-foreground font-semibold">{t('analytics.title')}</p>
              <p className="text-xs">{t('analytics.description')}</p>
            </div>
            <Switch
              id="analytics"
              checked={preferences.analytics}
              onCheckedChange={(checked) => setPreference('analytics', checked)}
              className="cursor-pointer"
              aria-label={t('analytics.ariaLabel')}
            />
          </div>
          <div className="flex flex-row items-center justify-between gap-2">
            <div>
              <p className="text-foreground font-semibold">{t('marketing.title')}</p>
              <p className="text-xs">{t('marketing.description')}</p>
            </div>
            <Switch
              id="marketing"
              checked={preferences.marketing}
              onCheckedChange={(checked) => setPreference('marketing', checked)}
              className="cursor-pointer"
              aria-label={t('marketing.ariaLabel')}
            />
          </div>
          <div className="flex flex-row items-center justify-between gap-2">
            <div>
              <p className="text-foreground font-semibold">{t('user.title')}</p>
              <p className="text-xs">{t('user.description')}</p>
            </div>
            <Switch
              id="user-data"
              checked={preferences.userData}
              onCheckedChange={(checked) => setPreference('userData', checked)}
              className="cursor-pointer"
              aria-label={t('user.ariaLabel')}
            />
          </div>
          <div className="flex flex-row items-center justify-between gap-2">
            <div>
              <p className="text-foreground font-semibold">{t('personalise.title')}</p>
              <p className="text-xs">{t('personalise.description')}</p>
            </div>
            <Switch
              id="ad-personalization"
              checked={preferences.adPersonalization}
              onCheckedChange={(checked) => setPreference('adPersonalization', checked)}
              className="cursor-pointer"
              aria-label={t('personalise.ariaLabel')}
            />
          </div>
          <div className="flex flex-row items-center justify-between gap-2">
            <div>
              <p className="text-foreground font-semibold">{t('preference.title')}</p>
              <p className="text-xs">{t('preference.description')}</p>
            </div>
            <Switch
              id="content-personalization"
              checked={preferences.contentPersonalization}
              onCheckedChange={(checked) => setPreference('contentPersonalization', checked)}
              className="cursor-pointer"
              aria-label={t('preference.ariaLabel')}
            />
          </div>
        </div>
        <div className="text-muted-foreground mt-2 text-xs">
          <p>
            {t('consentNotice')}{' '}
            <Link
              href={getDocumentPath('legal', 'privacy-policy')}
              className="text-primary underline hover:no-underline"
              aria-label={t('privacyPolicyAriaLabel')}
            >
              {t('privacyPolicy')}
            </Link>
            . {t('consentNoticeSuffix')}
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <Button
            onClick={() => {
              declineCookies()
              onOpenChange(false)
            }}
            className="cursor-pointer rounded-3xl text-xs uppercase transition-all duration-300"
            aria-label={t('declineAriaLabel')}
          >
            {t('decline')}
          </Button>
          <Button
            onClick={() => {
              acceptCookies(preferences)
              onOpenChange(false)
            }}
            className="cursor-pointer rounded-3xl text-xs uppercase transition-all duration-300"
            aria-label={t('acceptAriaLabel')}
          >
            {t('accept')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
