import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)
import { redirects } from './redirects'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const NEXT_PUBLIC_SERVER_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.__NEXT_PRIVATE_ORIGIN || 'http://localhost:3000'

/** Hosts Next/Image may optimize. Set when media is served from a public R2, S3, or Supabase URL. */
function storageRemotePatterns(): NonNullable<NextConfig['images']>['remotePatterns'] {
  const derivedSupabaseUrl = (() => {
    const endpoint = process.env.S3_ENDPOINT
    const bucket = process.env.S3_BUCKET
    if (!endpoint || !bucket) return undefined

    try {
      const url = new URL(endpoint)
      if (url.pathname.replace(/\/$/, '') !== '/storage/v1/s3') return undefined
      const publicHost = url.hostname.endsWith('.storage.supabase.co')
        ? url.hostname.replace('.storage.supabase.co', '.supabase.co')
        : url.host
      return `${url.protocol}//${publicHost}`
    } catch {
      return undefined
    }
  })()

  const urls = [process.env.R2_PUBLIC_URL, process.env.S3_PUBLIC_URL, derivedSupabaseUrl]
  const seen = new Set<string>()
  const patterns: NonNullable<NextConfig['images']>['remotePatterns'] = []

  for (const value of urls) {
    if (!value) continue
    const url = new URL(value)
    const key = `${url.protocol}//${url.hostname}`
    if (seen.has(key)) continue
    seen.add(key)

    patterns.push({
      hostname: url.hostname,
      protocol: url.protocol.replace(':', '') as 'http' | 'https',
    })
  }

  return patterns
}

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: 'security',
  },
  // Temporarily required on Windows until Next.js fixes Turbopack Sass resolution.
  // See: https://github.com/vercel/next.js/issues/86431
  sassOptions: {
    loadPaths: ['./node_modules/@payloadcms/ui/dist/scss/'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      {
        pathname: '/media/**',
      },
      {
        pathname: '/images/**',
      },
    ],
    qualities: [75, 85],
    remotePatterns: [
      ...[NEXT_PUBLIC_SERVER_URL /* 'https://example.com' */].map((item) => {
        const url = new URL(item)

        return {
          hostname: url.hostname,
          protocol: url.protocol.replace(':', '') as 'http' | 'https',
        }
      }),
      ...(storageRemotePatterns() ?? []),
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  reactStrictMode: true,
  redirects,
  headers() {
    const securityHeaders = [
      {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
      },
      {
        key: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin',
      },
      {
        key: 'X-Frame-Options',
        value: 'SAMEORIGIN',
      },
      {
        key: 'Content-Security-Policy',
        value: "frame-ancestors 'self'",
      },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
      },
      ...(process.env.NODE_ENV === 'production'
        ? [
            {
              key: 'Strict-Transport-Security',
              value: 'max-age=63072000; includeSubDomains; preload',
            },
          ]
        : []),
    ]

    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withNextIntl(withPayload(nextConfig, { devBundleServerPackages: false }))
