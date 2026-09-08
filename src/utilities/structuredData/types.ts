/** Minimal JSON-LD node shape used across generators. */
export type JsonLdNode = Record<string, unknown> & {
  '@context'?: string
  '@type'?: string | string[]
}
