import type { GlobalConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { COLLECTION_GROUPS } from '@/lib/collectionGroups'
import { getServerSideURL } from '@/utilities/getURL'
import { isAllowedGtmScriptUrl, isValidGtmId } from '@/utilities/gtm'
import { revalidateSiteSettings } from './hooks/revalidateSiteSettings'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  access: {
    read: () => true,
    update: authenticated,
  },
  admin: {
    group: COLLECTION_GROUPS.SETTINGS,
    description: 'Global site configuration — branding, analytics, reading, contact, and social.',
  },
  hooks: {
    afterChange: [revalidateSiteSettings],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        // ─── Brand ────────────────────────────────────────────────────────────
        {
          label: 'Brand',
          fields: [
            {
              name: 'siteName',
              type: 'text',
              required: true,
              defaultValue: 'My Website',
              admin: {
                description: 'Used in page titles, OG tags, and structured data.',
              },
            },
            {
              name: 'tagline',
              type: 'text',
              localized: true,
              admin: {
                description: 'Short phrase shown alongside the site name.',
              },
            },
            {
              name: 'description',
              type: 'textarea',
              localized: true,
              admin: {
                description: 'Default meta description when a page has no specific description.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    description:
                      'Primary logo — used on dark backgrounds (e.g. footer, dark header).',
                  },
                },
                {
                  name: 'logoDark',
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    description:
                      'Dark-mode logo — used on light backgrounds. Falls back to the primary logo if empty.',
                  },
                },
              ],
            },
            {
              name: 'favicon',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  'Favicon shown in browser tabs. Upload an ICO or SVG file. Falls back to /favicon.svg if empty.',
              },
            },
            {
              name: 'defaultOgImage',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  'Fallback Open Graph image when a page has no specific OG image set. Recommended size: 1200×630 px.',
              },
            },
          ],
        },

        {
          label: 'SEO',
          fields: [
            {
              name: 'twitterHandle',
              type: 'text',
              label: 'Twitter / X Handle',
              admin: {
                description: 'Used for Twitter Card attribution. Include the @, e.g. @yourbrand.',
              },
            },
            {
              name: 'googleSiteVerification',
              type: 'text',
              label: 'Google Search Console Verification',
              admin: {
                description:
                  'The content value of the Google site-verification meta tag (token only, not the full tag).',
              },
            },
          ],
        },

        {
          label: 'Contact',
          fields: [
            {
              name: 'contactEmail',
              type: 'email',
              label: 'Contact Email',
              admin: {
                description: 'Public contact email address. Used in footers and structured data.',
              },
            },
            {
              name: 'phone',
              type: 'text',
              label: 'Phone Number',
              admin: {
                description: 'Public phone number, e.g. +1 800 555 0100.',
              },
            },
            {
              name: 'address',
              type: 'textarea',
              label: 'Address',
              admin: {
                description: 'Physical address used in footers and local business structured data.',
              },
            },
          ],
        },

        {
          label: 'Analytics',
          fields: [
            {
              name: 'gtmId',
              type: 'text',
              label: 'Google Tag Manager ID',
              validate: (value: string | null | undefined) => {
                if (!value || !value.trim()) return true
                if (!isValidGtmId(value)) {
                  return 'Enter a valid Google Tag Manager ID (e.g. GTM-XXXXXXX).'
                }
                return true
              },
              admin: {
                description: 'e.g. GTM-XXXXXXX — leave empty to disable GTM.',
              },
            },
            {
              name: 'gtmScriptUrl',
              type: 'text',
              label: 'GTM Script URL (optional)',
              validate: (value: string | null | undefined) => {
                if (!value || !value.trim()) return true
                if (!isAllowedGtmScriptUrl(value, getServerSideURL())) {
                  return 'Must be an HTTPS URL on www.googletagmanager.com or a first-party subdomain of this site.'
                }
                return true
              },
              admin: {
                description:
                  'Override the default GTM script URL, useful for first-party proxy setups, e.g. https://tag.yourdomain.com/trigger.js.',
              },
            },
          ],
        },

        {
          label: 'Partners',
          fields: [
            {
              name: 'partners',
              type: 'array',
              label: 'Partner Logos',
              labels: {
                singular: 'Partner',
                plural: 'Partners',
              },
              admin: {
                initCollapsed: true,
                description:
                  'Dive center & partner logos displayed in the Home Hero, High Impact Hero, and Demo page marquee. Drag rows to reorder.',
                components: {
                  RowLabel: '@/SiteSettings/PartnerRowLabel#PartnerRowLabel',
                },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'name',
                      type: 'text',
                      label: 'Partner Name',
                      required: true,
                      admin: {
                        width: '50%',
                        description: 'e.g. "Deep Ocean" or "Orca Diving"',
                      },
                    },
                    {
                      name: 'url',
                      type: 'text',
                      label: 'Website URL (optional)',
                      admin: {
                        width: '50%',
                        description: 'Full URL including https://',
                      },
                    },
                  ],
                },
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Logo',
                  required: true,
                  admin: {
                    description:
                      'Prefer a transparent PNG or SVG logo so it blends cleanly over dark and light backgrounds.',
                  },
                },
              ],
            },
          ],
        },

        {
          label: 'Apps',
          fields: [
            {
              name: 'appStoreUrl',
              type: 'text',
              label: 'Apple App Store URL',
              defaultValue: 'https://apps.apple.com/us/app/thalio/id6751552538',
              admin: {
                description:
                  'Used across all App Store download buttons and QR codes on the website.',
              },
            },
            {
              name: 'playStoreUrl',
              type: 'text',
              label: 'Google Play Store URL',
              defaultValue:
                'https://play.google.com/store/apps/details?id=com.theoceandex.oceandex',
              admin: {
                description:
                  'Used across all Google Play download buttons and QR codes on the website.',
              },
            },
          ],
        },

        {
          label: 'Social',
          fields: [
            {
              name: 'socials',
              type: 'array',
              label: 'Social Links',
              admin: {
                description: 'Social profiles used in footers, structured data, and sharing.',
              },
              fields: [
                {
                  name: 'platform',
                  type: 'select',
                  required: true,
                  options: [
                    { label: 'Twitter / X', value: 'twitter' },
                    { label: 'LinkedIn', value: 'linkedin' },
                    { label: 'Facebook', value: 'facebook' },
                    { label: 'Instagram', value: 'instagram' },
                    { label: 'YouTube', value: 'youtube' },
                    { label: 'GitHub', value: 'github' },
                    { label: 'TikTok', value: 'tiktok' },
                    { label: 'Other', value: 'other' },
                  ],
                },
                {
                  name: 'url',
                  type: 'text',
                  required: true,
                  admin: {
                    description: 'Full URL including https://',
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
