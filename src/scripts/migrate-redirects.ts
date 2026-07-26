/**
 * One-shot migration from `@payloadcms/plugin-redirects` field shape to
 * `@whatworks/payload-redirects` (backfills type/matchType/enabled, normalizes
 * `from`, and primes the redirects cache).
 *
 *   pnpm migrate:redirects
 *
 * Safe to re-run — already-migrated docs are skipped.
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import { migrateFromOfficialRedirects } from '@whatworks/payload-redirects'

import config from '@payload-config'

const payload = await getPayload({ config })

const result = await migrateFromOfficialRedirects({ payload })

payload.logger.info(
  `Redirects migration: updated=${result.updated}, skipped=${result.skipped}, errors=${result.errors.length}`,
)

if (result.errors.length > 0) {
  for (const error of result.errors) {
    payload.logger.error(error)
  }
  process.exitCode = 1
}

process.exit()
