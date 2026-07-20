function getSiteURL() {
  if (process.env.NEXT_PUBLIC_SERVER_URL) {
    return process.env.NEXT_PUBLIC_SERVER_URL.replace(/\/$/, '')
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    const host = process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, '')
    return host.startsWith('http://') || host.startsWith('https://') ? host : `https://${host}`
  }

  return 'https://example.com'
}

const SITE_URL = getSiteURL()

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: SITE_URL,
  generateRobotsTxt: true,
  exclude: [
    '/posts-sitemap.xml',
    '/pages-sitemap.xml',
    '/authors-sitemap.xml',
    '/case-studies-sitemap.xml',
    '/*',
    '/blog/*',
    '/authors/*',
    '/case-studies/*',
  ],
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        disallow: '/admin/*',
      },
    ],
    additionalSitemaps: [
      `${SITE_URL}/pages-sitemap.xml`,
      `${SITE_URL}/posts-sitemap.xml`,
      `${SITE_URL}/authors-sitemap.xml`,
      `${SITE_URL}/case-studies-sitemap.xml`,
    ],
  },
}
