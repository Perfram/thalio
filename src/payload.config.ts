import { postgresAdapter } from '@payloadcms/db-postgres'
import { s3Storage } from '@payloadcms/storage-s3'
import { betterAuthPlugin } from 'payload-auth/better-auth'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Authors } from './collections/Authors'
import { CaseStudies } from './collections/CaseStudies'
import { Categories } from './collections/Categories'
import { Legal } from './collections/Legal'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Users } from './collections/Users'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { SiteSettings } from './SiteSettings/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from './i18n/locales'
import { payloadAuthOptions } from './lib/auth/options'
import { silenceKnownPayloadAuthWarnings } from './lib/auth/payload-auth-workarounds'
import { env } from './lib/env'
import { resolveMediaStorage } from './lib/media-storage'

// payload-auth 3.0.0 logs a harmless adapter error on every session lookup.
silenceKnownPayloadAuthWarnings()

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Without a bucket, uploads stay on local disk (public/media). R2 and S3 are exclusive.
const mediaStorage = resolveMediaStorage(env)

const storagePlugins = mediaStorage
  ? [
      s3Storage({
        collections: {
          media: mediaFileOptions(mediaStorage.publicUrl),
        },
        bucket: mediaStorage.bucket,
        config: mediaStorage.config,
      }),
    ]
  : []

function encodeStoragePath(filePath: string): string {
  return filePath
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/')
}

function mediaFileOptions(publicUrl: string | undefined) {
  if (!publicUrl) return true

  return {
    // Serve files directly from the bucket's public CDN URL instead of through Payload.
    disablePayloadAccessControl: true as const,
    generateFileURL: ({ filename: fileName, prefix }: { filename: string; prefix?: string }) =>
      `${publicUrl}/${encodeStoragePath(prefix ? `${prefix}/${fileName}` : fileName)}`,
  }
}

export default buildConfig({
  admin: {
    components: {
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeDashboard: ['@/components/BeforeDashboard'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: postgresAdapter({
    pool: {
      connectionString: env.DATABASE_URL,
    },
  }),
  collections: [Pages, Posts, CaseStudies, Legal, Media, Categories, Authors, Users],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [Header, Footer, SiteSettings],
  localization: {
    locales: SUPPORTED_LOCALES.map(({ code, label }) => ({ code, label })),
    defaultLocale: DEFAULT_LOCALE,
    fallback: false,
  },
  // betterAuthPlugin first: it owns users, sessions, accounts, and the admin login.
  plugins: [betterAuthPlugin(payloadAuthOptions), ...plugins, ...storagePlugins],
  secret: env.PAYLOAD_SECRET,
  serverURL: getServerSideURL(),
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
