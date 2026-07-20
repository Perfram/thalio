import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import { uniqueSlug } from './slugify'

type LexicalNode = {
  type?: string
  tag?: string
  text?: string
  children?: LexicalNode[]
  [key: string]: unknown
}

export type TocHeading = {
  id: string
  text: string
  level: 2 | 3 | 4
}

/** Flatten Lexical text nodes into a plain string. */
export const getLexicalPlainText = (node: LexicalNode | null | undefined): string => {
  if (!node) return ''
  if (typeof node.text === 'string') return node.text
  if (!Array.isArray(node.children)) return ''
  return node.children.map(getLexicalPlainText).join('')
}

/**
 * Walk Lexical editor state and collect h2–h4 headings with stable ids
 * suitable for in-page anchors / table of contents.
 */
export const extractHeadings = (
  content: SerializedEditorState | null | undefined,
): TocHeading[] => {
  if (!content?.root?.children) return []

  const headings: TocHeading[] = []
  const used = new Set<string>()

  const walk = (nodes: LexicalNode[]) => {
    for (const node of nodes) {
      if (node.type === 'heading' && typeof node.tag === 'string') {
        const level = Number(node.tag.replace('h', ''))
        if (level >= 2 && level <= 4) {
          const text = getLexicalPlainText(node).trim()
          if (text) {
            headings.push({
              id: uniqueSlug(text, used),
              text,
              level: level as 2 | 3 | 4,
            })
          }
        }
      }

      if (Array.isArray(node.children)) {
        walk(node.children)
      }
    }
  }

  walk(content.root.children as LexicalNode[])
  return headings
}

/** Estimate reading time from Lexical content (~200 wpm). */
export const getReadingTimeMinutes = (
  content: SerializedEditorState | null | undefined,
  wordsPerMinute = 200,
): number => {
  const text = getLexicalPlainText(content?.root as LexicalNode | undefined)
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length

  return Math.max(1, Math.ceil(words / wordsPerMinute))
}
