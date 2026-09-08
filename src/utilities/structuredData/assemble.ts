import { withoutBlockArticleStructuredData } from './article'
import { mergeStructuredData } from './merge'
import type { JsonLdNode } from './types'

/**
 * Assemble page JSON-LD: keep page-level nodes (e.g. Article / WebPage) and
 * merge block-level nodes after stripping any block Article duplicates.
 */
export function assemblePageStructuredData(args: {
  pageNodes: (JsonLdNode | null | undefined)[]
  /** Block-generated nodes; Article types are filtered out. */
  blockNodes?: JsonLdNode[]
}): JsonLdNode[] {
  return mergeStructuredData(
    ...args.pageNodes,
    ...withoutBlockArticleStructuredData(args.blockNodes ?? []),
  )
}
