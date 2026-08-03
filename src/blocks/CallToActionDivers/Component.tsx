import React from 'react'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'

import type { CallToActionDiversBlock as CallToActionDiversBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

const SOCIAL_PROOF_AVATARS = [
  '/images/avatars/diver-1.svg',
  '/images/avatars/diver-2.svg',
  '/images/avatars/diver-3.svg',
  '/images/avatars/diver-4.svg',
] as const

type Props = CallToActionDiversBlockProps & {
  className?: string
  disableInnerContainer?: boolean
}

export const CallToActionDiversBlock: React.FC<Props> = ({
  backgroundImage,
  className,
  description,
  heading,
  link,
  socialProof,
}) => {
  const background = typeof backgroundImage === 'object' ? backgroundImage : null
  const showSocialProof = Boolean(
    socialProof?.enabled && (socialProof.metric || socialProof.caption),
  )

  return (
    <div className={cn('container', className)}>
      <div className="relative isolate overflow-hidden rounded-3xl">
        {background && (
          <Media
            resource={background}
            fill
            alt=""
            imgClassName="object-cover"
            className="absolute inset-0 -z-20"
            size="100vw"
          />
        )}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-r from-secondary-950/80 via-secondary-950/55 to-secondary-950/35"
        />

        <div
          className={cn(
            'relative flex flex-col gap-10 p-8 sm:p-10 md:p-12 lg:flex-row lg:items-center lg:justify-between lg:gap-16 lg:p-14',
          )}
        >
          <div className="flex max-w-xl flex-col items-start gap-6 text-primary-foreground lg:gap-8">
            <div className="space-y-4">
              <h2 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                {heading}
              </h2>
              {description && (
                <p className="max-w-lg text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
                  {description}
                </p>
              )}
            </div>

            {link?.label && (
              <CMSLink
                type={link.type}
                url={link.url}
                reference={link.reference}
                newTab={link.newTab}
                label={link.label}
                appearance="default"
                size="lg"
                className="bg-accent-400 text-secondary-950 hover:bg-accent-400/90"
              >
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </CMSLink>
            )}
          </div>

          {showSocialProof && (
            <aside className="w-full shrink-0 rounded-2xl bg-background p-6 shadow-lg sm:max-w-xs lg:w-72">
              {socialProof?.metric && (
                <p className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                  {socialProof.metric}
                </p>
              )}

              <div className="mt-10 space-y-3">
                <div className="flex" aria-hidden="true">
                  {SOCIAL_PROOF_AVATARS.map((src, index) => (
                    <div
                      key={src}
                      className={cn(
                        'relative size-10 overflow-hidden rounded-full border-2 border-background bg-muted',
                        index > 0 && '-ml-2.5',
                      )}
                    >
                      <Image
                        src={src}
                        alt=""
                        width={40}
                        height={40}
                        className="size-full object-cover"
                      />
                    </div>
                  ))}
                </div>
                {socialProof?.caption && (
                  <p className="text-sm leading-snug text-muted-foreground">
                    {socialProof.caption}
                  </p>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  )
}
