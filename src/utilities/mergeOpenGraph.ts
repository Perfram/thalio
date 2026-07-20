import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'

const baseOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  images: [
    {
      url: `${getServerSideURL()}/website-template-OG.webp`,
    },
  ],
  locale: 'en_US',
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...baseOpenGraph,
    ...og,
    images: og?.images ? og.images : baseOpenGraph.images,
  }
}
