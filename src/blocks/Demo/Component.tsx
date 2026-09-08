import React from 'react'
import type { Form as FormType } from '@payloadcms/plugin-form-builder/types'

import type { DemoBlock as DemoBlockProps } from '@/payload-types'

import { FormBlock } from '@/blocks/Form/Component'
import { LogoMarquee } from '@/heros/HomeHero/LogoMarquee'
import RichText from '@/components/RichText'
import { cn } from '@/utilities/ui'

type Props = DemoBlockProps & {
  className?: string
  disableInnerContainer?: boolean
}

export const DemoBlock: React.FC<Props> = ({ className, content, form, trustedHeading }) => {
  if (typeof form !== 'object' || !form) return null

  return (
    <div className={cn('container', className)}>
      <div className="grid items-stretch gap-10 lg:grid-cols-2 lg:gap-12">
        <div className="flex min-w-0 flex-col gap-8 lg:gap-10">
          {content && (
            <RichText className="text-muted-foreground" data={content} enableGutter={false} />
          )}

          <div className="mt-auto space-y-4">
            {trustedHeading && (
              <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
                {trustedHeading}
              </p>
            )}
            <LogoMarquee />
          </div>
        </div>

        <FormBlock enableIntro={false} form={form as unknown as FormType} />
      </div>
    </div>
  )
}
