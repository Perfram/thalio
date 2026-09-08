import React from 'react'

import type { JsonLdNode } from '@/utilities/structuredData'

type Props = {
  schema: JsonLdNode
}

export function JsonLd({ schema }: Props) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
