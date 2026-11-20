import React from 'react'
import { getTranslations } from 'next-intl/server'
import {
  Facebook,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
  type LucideIcon,
} from 'lucide-react'

import type { TeamBlock as TeamBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

type Props = TeamBlockProps & {
  className?: string
  disableInnerContainer?: boolean
}

const SOCIAL_ICONS: Record<string, LucideIcon> = {
  website: Globe,
  linkedin: Linkedin,
  x: Twitter,
  twitter: Twitter,
  github: Github,
  instagram: Instagram,
  facebook: Facebook,
  youtube: Youtube,
  other: Globe,
}

const isHexDark = (hex?: string | null): boolean => {
  if (!hex || !/^#([0-9A-F]{3}){1,2}$/i.test(hex)) return false

  const raw = hex.slice(1)
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((char) => char + char)
          .join('')
      : raw
  const value = Number.parseInt(full, 16)
  const r = (value >> 16) & 255
  const g = (value >> 8) & 255
  const b = value & 255

  return (r * 299 + g * 587 + b * 114) / 1000 < 150
}

export const TeamBlock: React.FC<Props> = async ({
  backgroundColor,
  className,
  description,
  heading,
  people,
}) => {
  const t = await getTranslations('authors')
  const members = (people ?? []).filter((person) => person.name)
  const isDark = isHexDark(backgroundColor)

  if (members.length === 0) return null

  return (
    <div
      className={cn(
        backgroundColor && 'py-18 md:py-24',
        className,
        isDark && 'text-primary-foreground',
      )}
      style={backgroundColor ? { backgroundColor } : undefined}
    >
      <div className="container">
        <div className="mb-10 max-w-2xl md:mb-14">
          {heading && (
            <h2 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              {heading}
            </h2>
          )}
          {description && (
            <p
              className={cn(
                'mt-4 text-lg leading-relaxed',
                isDark ? 'text-primary-foreground/80' : 'text-muted-foreground',
              )}
            >
              {description}
            </p>
          )}
        </div>

        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((person, index) => {
            const photo = typeof person.photo === 'object' ? person.photo : null
            const socials = (person.socials ?? []).filter((social) => social.url)

            return (
              <li key={person.id || `person-${index}`} className="flex items-start gap-4">
                {photo && (
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl sm:size-20">
                    <Media
                      resource={photo}
                      fill
                      alt=""
                      htmlElement={null}
                      imgClassName="object-cover"
                      pictureClassName="absolute inset-0"
                      size="80px"
                    />
                  </div>
                )}

                <div className="min-w-0 pt-0.5">
                  <h3 className="text-base font-semibold tracking-tight sm:text-lg">
                    {person.name}
                  </h3>
                  {person.role && (
                    <p
                      className={cn(
                        'text-sm',
                        isDark ? 'text-primary-foreground/70' : 'text-muted-foreground',
                      )}
                    >
                      {person.role}
                    </p>
                  )}

                  {socials.length > 0 && (
                    <ul className="mt-3 flex items-center gap-4">
                      {socials.map((social, socialIndex) => {
                        const Icon = SOCIAL_ICONS[social.platform] ?? Globe
                        const label = t.has(`social.${social.platform}`)
                          ? t(`social.${social.platform}`)
                          : social.platform

                        return (
                          <li key={social.id || `${social.platform}-${socialIndex}`}>
                            <a
                              href={social.url!}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={label}
                              className={cn(
                                'flex items-center justify-center rounded-full transition-opacity hover:opacity-70',
                                isDark
                                  ? 'text-primary-foreground/85'
                                  : 'text-muted-foreground hover:text-foreground',
                              )}
                            >
                              <Icon className="size-4" aria-hidden="true" />
                            </a>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
