import React from 'react'

import type { FAQBlock as FAQBlockProps } from '@/payload-types'

import { JsonLd } from '@/components/JsonLd'
import { FAQBlockClient } from './Component.client'

type Props = FAQBlockProps & {
  className?: string
  disableInnerContainer?: boolean
}

export const FAQBlock: React.FC<Props> = (props) => {
  const { items } = props

  const mainEntity =
    items
      ?.filter((item) => Boolean(item.question) && Boolean(item.answer))
      .map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })) ?? []

  const faqSchema =
    mainEntity.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity,
        }
      : null

  return (
    <>
      {faqSchema && <JsonLd schema={faqSchema} />}
      <FAQBlockClient {...props} />
    </>
  )
}
