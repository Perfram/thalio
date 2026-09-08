import type { JsonLdNode } from './types'

function typeIncludes(nodeType: string | string[] | undefined, target: string): boolean {
  if (nodeType === target) return true
  if (Array.isArray(nodeType) && nodeType.includes(target)) return true
  return false
}

/** True when a JSON-LD node is (or includes) schema.org Article. */
export function isArticleJsonLdNode(node: JsonLdNode): boolean {
  return typeIncludes(node['@type'], 'Article')
}

/**
 * Strip block-level Article nodes before merging with a page-level Article.
 * Multiple Article headlines on one URL get flagged by Google Rich Results.
 */
export function withoutBlockArticleStructuredData(blockNodes: JsonLdNode[]): JsonLdNode[] {
  return blockNodes.filter((node) => !isArticleJsonLdNode(node))
}
