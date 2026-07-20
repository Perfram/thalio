/**
 * Turn a heading (or any label) into a URL-safe slug.
 * Strips diacritics so Spanish titles still produce stable anchors.
 */
export const slugify = (text: string): string => {
  return (
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  )
}

/** Assign a unique slug within a document, appending -2, -3, … on collision. */
export const uniqueSlug = (text: string, used: Set<string>): string => {
  const base = slugify(text)
  let slug = base
  let n = 2

  while (used.has(slug)) {
    slug = `${base}-${n++}`
  }

  used.add(slug)
  return slug
}
