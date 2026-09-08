import { describe, expect, it } from 'vitest'

import {
  assemblePageStructuredData,
  resolveSchemaDates,
  withoutBlockArticleStructuredData,
} from '@/utilities/structuredData'

describe('resolveSchemaDates', () => {
  it('omits dates when none are provided', () => {
    expect(resolveSchemaDates({})).toEqual({})
  })

  it('falls back to createdAt for datePublished', () => {
    expect(
      resolveSchemaDates({
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-02-01T00:00:00.000Z',
      }),
    ).toEqual({
      datePublished: '2024-01-01T00:00:00.000Z',
      dateModified: '2024-02-01T00:00:00.000Z',
    })
  })

  it('clamps dateModified so it never precedes datePublished', () => {
    expect(
      resolveSchemaDates({
        publishedAt: '2024-06-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      }),
    ).toEqual({
      datePublished: '2024-06-01T00:00:00.000Z',
      dateModified: '2024-06-01T00:00:00.000Z',
    })
  })
})

describe('withoutBlockArticleStructuredData', () => {
  it('strips Article nodes from block output', () => {
    const nodes = withoutBlockArticleStructuredData([
      { '@type': 'Article', headline: 'From block' },
      { '@type': 'FAQPage', mainEntity: [] },
      { '@type': ['Article', 'BlogPosting'], headline: 'Also article' },
    ])

    expect(nodes).toEqual([{ '@type': 'FAQPage', mainEntity: [] }])
  })
})

describe('assemblePageStructuredData', () => {
  it('keeps page Article and drops block Article', () => {
    const result = assemblePageStructuredData({
      pageNodes: [{ '@type': 'Article', headline: 'Post' }],
      blockNodes: [
        { '@type': 'Article', headline: 'Block' },
        { '@type': 'Review', reviewBody: 'Great' },
      ],
    })

    expect(result).toEqual([
      { '@type': 'Article', headline: 'Post' },
      { '@type': 'Review', reviewBody: 'Great' },
    ])
  })
})
