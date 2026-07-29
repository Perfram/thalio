import React from 'react'

type Props = {
  quote: string
  name?: string | null
  role?: string | null
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export const CaseStudyTestimonial: React.FC<Props> = ({ quote, name, role }) => {
  return (
    <figure className="rounded-xl bg-accent-50 px-6 py-8 sm:px-8 sm:py-10">
      <blockquote className="text-xl sm:text-2xl font-semibold tracking-tight leading-snug text-foreground">
        &ldquo;{quote}&rdquo;
      </blockquote>

      {(name || role) && (
        <figcaption className="mt-8 flex items-center gap-3">
          {name && (
            <div
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
              aria-hidden="true"
            >
              {getInitials(name)}
            </div>
          )}
          <div className="min-w-0">
            {name && <p className="text-sm font-semibold text-foreground">{name}</p>}
            {role && <p className="text-sm text-muted-foreground">{role}</p>}
          </div>
        </figcaption>
      )}
    </figure>
  )
}
