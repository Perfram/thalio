/**
 * Server-side environment validation. Import `env` instead of reading `process.env` in server
 * code so a missing variable fails at startup with its name.
 *
 * Do not import this from client components or from `src/proxy.ts`. Middleware runs on the edge
 * and keeps reading `process.env.REDIRECTS_SECRET` in `src/redirects.config.ts`.
 */
import 'server-only'

import { z } from 'zod'

function clean(value: unknown): unknown {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  return trimmed === '' ? undefined : trimmed
}

const optionalString = z.preprocess(clean, z.string().min(1).optional())

/** http(s) only. `z.httpUrl()` rejects localhost, which is the local dev origin. */
const httpUrlString = z.string().refine((value) => {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}, 'Must be an http(s) URL')

const optionalUrl = z.preprocess(clean, httpUrlString.optional())

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

  DATABASE_URL: z.preprocess(clean, z.string().min(1, 'DATABASE_URL is required')),
  PAYLOAD_SECRET: z.preprocess(clean, z.string().min(1, 'PAYLOAD_SECRET is required')),

  /** Public origin. No trailing slash. Vercel can still fall back via getServerSideURL. */
  NEXT_PUBLIC_SERVER_URL: optionalUrl,
  NEXT_PUBLIC_SITE_NAME: optionalString,
  NEXT_PUBLIC_APP_STORE_URL: optionalUrl,
  NEXT_PUBLIC_PLAY_STORE_URL: optionalUrl,

  /** Authorises /api/payload-jobs/run. Logged-in admins can run jobs when this is unset. */
  CRON_SECRET: optionalString,
  /** Shared with the live-preview route. An empty value leaves preview open. */
  PREVIEW_SECRET: optionalString,
  /** Shared with the redirects middleware. An empty value leaves those endpoints open. */
  REDIRECTS_SECRET: optionalString,

  /** Falls back to PAYLOAD_SECRET. Set this to rotate auth sessions without rotating Payload. */
  BETTER_AUTH_SECRET: optionalString,
  /** Both are required before the admin login shows a Google button. */
  GOOGLE_CLIENT_ID: optionalString,
  GOOGLE_CLIENT_SECRET: optionalString,

  // Cloudflare R2 (S3 API). Unset means uploads stay on local disk.
  R2_BUCKET: optionalString,
  R2_ENDPOINT: optionalUrl,
  R2_ACCESS_KEY_ID: optionalString,
  R2_SECRET_ACCESS_KEY: optionalString,
  /** Public bucket URL or custom domain. No trailing slash. */
  R2_PUBLIC_URL: optionalUrl,

  // AWS S3, or another S3-compatible service when S3_ENDPOINT is set.
  S3_BUCKET: optionalString,
  S3_REGION: optionalString,
  S3_ACCESS_KEY_ID: optionalString,
  S3_SECRET_ACCESS_KEY: optionalString,
  S3_ENDPOINT: optionalUrl,
  /** Public object URL origin. No trailing slash. */
  S3_PUBLIC_URL: optionalUrl,
})

export type Env = z.output<typeof schema>

export function parseEnv(source: Record<string, string | undefined>): Env {
  const parsed = schema.safeParse(source)
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n')
    throw new Error(`Invalid environment variables:\n${issues}`)
  }
  return parsed.data
}

export const env = parseEnv(process.env)
