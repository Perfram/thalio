import type { GlobalAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'
import { LOCALE_CODES } from '@/i18n/locales'

export const revalidateHeader: GlobalAfterChangeHook = ({
  doc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating header across all locales')

    for (const code of LOCALE_CODES) {
      revalidateTag(`global_header_${code}`, 'max')
    }
  }

  return doc
}
