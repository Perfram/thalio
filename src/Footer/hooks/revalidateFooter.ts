import type { GlobalAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'
import { LOCALE_CODES } from '@/i18n/locales'

export const revalidateFooter: GlobalAfterChangeHook = ({
  doc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating footer across all locales')

    for (const code of LOCALE_CODES) {
      revalidateTag(`global_footer_${code}`, 'max')
    }
  }

  return doc
}
