'use client'

import React from 'react'

import type { Media } from '@/payload-types'

import { Media as MediaComponent } from '@/components/Media'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { cn } from '@/utilities/ui'

type FeatureCard = {
  title: string
  text: string
  image: number | Media
  backgroundColor?: string | null
  id?: string | null
}

type Props = {
  heading: string
  cards: FeatureCard[]
  className?: string
  disableInnerContainer?: boolean
}

const FALLBACK_BACKS = ['#dbeafe', '#e0f2fe', '#d1fae5', '#fef3c7', '#fce7f3', '#e2e8f0']

/** Resting tilt, in degrees. Alternates so the row looks shuffled. */
const TILTS = [-2.25, 1.75, -1.5, 2, -1.25, 1.5]

export const FeaturesCardsBlock: React.FC<Props> = ({ cards, className, heading }) => {
  const items = (cards ?? []).filter((card) => card?.title && card?.text && card?.image)
  if (items.length === 0) return null

  return (
    <Carousel className={cn('w-full', className)} opts={{ align: 'start', containScroll: 'trimSnaps' }}>
      <div className="container mb-8 flex items-center justify-between gap-6 md:mb-10">
        {heading && (
          <h2 className="max-w-3xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            {heading}
          </h2>
        )}
        <div className="flex shrink-0 gap-2">
          <CarouselPrevious className="static top-auto right-auto bottom-auto left-auto size-12 translate-none" />
          <CarouselNext className="static top-auto right-auto bottom-auto left-auto size-12 translate-none" />
        </div>
      </div>

      <div className="overflow-x-clip">
        <div className="container">
          <CarouselContent
            className="-ml-3 py-3 md:-ml-4"
            viewportClassName="overflow-visible"
          >
            {items.map((card, index) => (
              <CarouselItem
                key={card.id || `${card.title}-${index}`}
                className="basis-[86%] pl-3 sm:basis-[48%] md:pl-4 lg:basis-[38%]"
              >
                <FeatureSlide card={card} index={index} />
              </CarouselItem>
            ))}
          </CarouselContent>
        </div>
      </div>
    </Carousel>
  )
}

function FeatureSlide({ card, index }: { card: FeatureCard; index: number }) {
  const image = typeof card.image === 'object' ? (card.image as Media) : null
  const tilt = TILTS[index % TILTS.length] ?? -2
  const back = card.backgroundColor || FALLBACK_BACKS[index % FALLBACK_BACKS.length]

  return (
    <div className="relative h-full px-3 pt-3 pb-4">
      <div
        aria-hidden="true"
        className="absolute inset-x-5 top-5 bottom-6 rounded-2xl"
        style={{
          backgroundColor: back,
          transform: `rotate(${-tilt * 0.85}deg) translate(8px, -6px)`,
        }}
      />
      <Card
        className="relative flex h-full flex-col gap-0 overflow-hidden rounded-2xl border-0 shadow-none bg-card p-0 transition-transform duration-300 ease-out transform-[rotate(var(--tilt))] motion-safe:hover:transform-[translateY(-6px)_rotate(var(--tilt-hover))]"
        style={
          {
            '--tilt': `${tilt}deg`,
            '--tilt-hover': `${-tilt * 1.6}deg`,
          } as React.CSSProperties
        }
      >
        <CardHeader className="p-5 pb-4">
          <CardTitle className="text-xl leading-snug">{card.title}</CardTitle>
          <CardDescription className="text-sm leading-relaxed">{card.text}</CardDescription>
        </CardHeader>
        {image && (
          <div className="relative mt-auto aspect-4/3 w-full">
            <MediaComponent
              resource={image}
              fill
              size="(min-width: 1024px) 33vw, 86vw"
              imgClassName="object-cover"
              alt={card.title}
            />
          </div>
        )}
      </Card>
    </div>
  )
}
