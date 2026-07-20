import React from 'react'

import type { FishCollectBlock as FishCollectBlockProps } from '@/payload-types'

import { FishCollectBlockClient } from './Component.client'

type Props = FishCollectBlockProps & {
  className?: string
  disableInnerContainer?: boolean
}

export const FishCollectBlock: React.FC<Props> = (props) => {
  return <FishCollectBlockClient {...props} />
}
