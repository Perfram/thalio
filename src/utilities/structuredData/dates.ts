/**
 * Normalize a date-like value to an ISO-8601 string.
 * Returns undefined when the value is missing or invalid — never invents "now".
 */
export function toIsoDate(value?: string | Date | null): string | undefined {
  if (value == null || value === '') return undefined

  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return undefined

  return date.toISOString()
}

/**
 * Resolve schema.org datePublished / dateModified without inventing timestamps
 * or emitting a dateModified that precedes datePublished.
 */
export function resolveSchemaDates(args: {
  publishedAt?: string | Date | null
  createdAt?: string | Date | null
  updatedAt?: string | Date | null
}): { datePublished?: string; dateModified?: string } {
  const published = toIsoDate(args.publishedAt) || toIsoDate(args.createdAt)
  const updated = toIsoDate(args.updatedAt)

  const modified =
    published && updated
      ? new Date(updated) >= new Date(published)
        ? updated
        : published
      : updated || published

  return {
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
  }
}
