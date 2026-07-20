import type { Field } from 'payload'

/**
 * Per-document robots directives for the SEO tab.
 * noindex and nofollow are independent — enabling one does not imply the other.
 */
export const metaRobotsFields: Field = {
  type: 'row',
  fields: [
    {
      name: 'noindex',
      type: 'checkbox',
      label: 'noindex',
      defaultValue: false,
      admin: {
        width: '50%',
        description:
          'Exclude this page from search results. Links can still be followed unless nofollow is also enabled.',
      },
    },
    {
      name: 'nofollow',
      type: 'checkbox',
      label: 'nofollow',
      defaultValue: false,
      admin: {
        width: '50%',
        description: 'Tell crawlers not to follow links on this page.',
      },
    },
  ],
}
