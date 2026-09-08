import type { JsonLdNode } from './types'

/** Drop null/undefined entries and return a flat list ready to serialize. */
export function mergeStructuredData(
  ...entries: (JsonLdNode | JsonLdNode[] | null | undefined)[]
): JsonLdNode[] {
  const result: JsonLdNode[] = []

  for (const entry of entries) {
    if (!entry) continue
    if (Array.isArray(entry)) {
      for (const node of entry) {
        if (node) result.push(node)
      }
      continue
    }
    result.push(entry)
  }

  return result
}
