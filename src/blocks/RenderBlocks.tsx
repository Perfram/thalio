import React from 'react'

import type { Page } from '@/payload-types'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { CallToActionDiversBlock } from '@/blocks/CallToActionDivers/Component'
import { ContactBlock } from '@/blocks/Contact/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { DemoBlock } from '@/blocks/Demo/Component'
import { FAQBlock } from '@/blocks/FAQ/Component'
import { FeaturesCardsBlock } from '@/blocks/FeaturesCards/Component'
import { FishCollectBlock } from '@/blocks/FishCollect/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { MentionsBlock } from '@/blocks/Mentions/Component'
import { StepsBlock } from '@/blocks/Steps/Component'
import { TeamBlock } from '@/blocks/Team/Component'
import { MediaTextBlock } from './MediaText/Component'

const blockComponents = {
  archive: ArchiveBlock,
  contact: ContactBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  ctaDivers: CallToActionDiversBlock,
  demo: DemoBlock,
  faq: FAQBlock,
  featuresCards: FeaturesCardsBlock,
  formBlock: FormBlock,
  mediaBlock: MediaBlock,
  mediaText: MediaTextBlock,
  mentions: MentionsBlock,
  steps: StepsBlock,
  team: TeamBlock,
}

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
}> = (props) => {
  const { blocks } = props

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    const contentBlocks = blocks.filter((block) => block.blockType !== 'fishCollect')
    const fishBlocks = blocks.filter((block) => block.blockType === 'fishCollect')
    const scatteredFish = fishBlocks.flatMap((block) => block.fish ?? [])

    return (
      <div className="relative">
        {contentBlocks.map((block, index) => {
          const { blockType } = block

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType]

            if (Block) {
              const hasCustomBackground =
                'backgroundColor' in block && Boolean(block.backgroundColor)
              const isLast = index === contentBlocks.length - 1

              return (
                <section
                  className={
                    hasCustomBackground
                      ? undefined
                      : isLast
                        ? 'py-18 pb-0 md:pt-24 md:pb-0'
                        : 'py-18 md:py-24'
                  }
                  data-fish-slot=""
                  key={block.id || index}
                >
                  {/* @ts-expect-error there may be some mismatch between the expected types here */}
                  <Block {...block} disableInnerContainer />
                </section>
              )
            }
          }
          return null
        })}

        {fishBlocks[0] && scatteredFish.length > 0 && (
          <FishCollectBlock {...fishBlocks[0]} fish={scatteredFish} />
        )}
      </div>
    )
  }

  return null
}
