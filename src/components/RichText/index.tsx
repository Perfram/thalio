import { MediaBlock } from '@/blocks/MediaBlock/Component'
import {
  DefaultNodeTypes,
  SerializedBlockNode,
  SerializedHeadingNode,
  SerializedLinkNode,
} from '@payloadcms/richtext-lexical'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import {
  JSXConvertersFunction,
  LinkJSXConverter,
  RichText as ConvertRichText,
} from '@payloadcms/richtext-lexical/react'
import { useLocale } from 'next-intl'
import React from 'react'

import { CodeBlock, CodeBlockProps } from '@/blocks/Code/Component'

import type {
  BannerBlock as BannerBlockProps,
  CallToActionBlock as CTABlockProps,
  MediaBlock as MediaBlockProps,
} from '@/payload-types'
import { BannerBlock } from '@/blocks/Banner/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { cn } from '@/utilities/ui'
import { buildLocalizedPath, getDocumentPath } from '@/config/site'
import type { LocaleCode } from '@/i18n/locales'
import { getLexicalPlainText } from '@/utilities/extractHeadings'
import { uniqueSlug } from '@/utilities/slugify'
import { isExternalHref, stripLocalePrefix } from '@/utilities/href'

type NodeTypes =
  | DefaultNodeTypes
  | SerializedBlockNode<BannerBlockProps>
  | SerializedBlockNode<CTABlockProps>
  | SerializedBlockNode<CodeBlockProps>
  | SerializedBlockNode<MediaBlockProps>

/**
 * `LinkJSXConverter` renders a plain `<a href>` (not a Next.js/next-intl
 * `Link`), so — unlike CMSLink and friends — the locale prefix must be baked
 * into the href here directly, using the locale active for this render.
 */
const makeInternalDocToHref = (locale: LocaleCode) => {
  return ({ linkNode }: { linkNode: SerializedLinkNode }) => {
    const { value, relationTo } = linkNode.fields.doc!
    if (typeof value !== 'object') {
      throw new Error('Expected value to be an object')
    }
    return buildLocalizedPath(locale, getDocumentPath(relationTo, value.slug as string))
  }
}

const localizeCustomHref = (locale: LocaleCode, href: string): string => {
  if (!href || isExternalHref(href) || href.startsWith('#') || href.startsWith('?')) return href
  return buildLocalizedPath(locale, stripLocalePrefix(href))
}

const makeJsxConverters = (
  locale: LocaleCode,
  options?: { headingAnchors?: boolean },
): JSXConvertersFunction<NodeTypes> => {
  const usedHeadingIds = new Set<string>()
  const linkConverters = LinkJSXConverter({ internalDocToHref: makeInternalDocToHref(locale) })
  const convertLink = linkConverters.link

  return ({ defaultConverters }) => ({
    ...defaultConverters,
    ...linkConverters,
    // Prefix relative custom URLs once (strip accidental `/es` first).
    // Clone fields so we never mutate the editor state in place.
    link: (args) => {
      if (typeof convertLink !== 'function') return null

      const { node } = args
      if (node.fields?.linkType !== 'internal' && typeof node.fields?.url === 'string') {
        return convertLink({
          ...args,
          node: {
            ...node,
            fields: {
              ...node.fields,
              url: localizeCustomHref(locale, node.fields.url),
            },
          },
        })
      }
      return convertLink(args)
    },
    ...(options?.headingAnchors
      ? {
          heading: ({ node, nodesToJSX }) => {
            const children = nodesToJSX({ nodes: node.children })
            const Tag = node.tag as SerializedHeadingNode['tag']
            const text = getLexicalPlainText(node).trim()
            const id = text ? uniqueSlug(text, usedHeadingIds) : undefined

            return React.createElement(
              Tag,
              { id, className: id ? 'scroll-mt-28' : undefined },
              children,
            )
          },
        }
      : {}),
    blocks: {
      banner: ({ node }) => <BannerBlock className="col-start-2 mb-4" {...node.fields} />,
      mediaBlock: ({ node }) => (
        <MediaBlock
          className="col-start-1 col-span-3"
          imgClassName="m-0"
          {...node.fields}
          captionClassName="mx-auto max-w-[48rem]"
          enableGutter={false}
          disableInnerContainer={true}
        />
      ),
      code: ({ node }) => <CodeBlock className="col-start-2" {...node.fields} />,
      cta: ({ node }) => <CallToActionBlock {...node.fields} />,
    },
  })
}

type Props = {
  data: SerializedEditorState
  enableGutter?: boolean
  enableProse?: boolean
  /** Add stable `id` attributes to headings for in-page TOC anchors. */
  headingAnchors?: boolean
} & React.HTMLAttributes<HTMLDivElement>

export default function RichText(props: Props) {
  const {
    className,
    enableProse = true,
    enableGutter = true,
    headingAnchors = false,
    ...rest
  } = props
  const locale = useLocale() as LocaleCode

  return (
    <ConvertRichText
      converters={makeJsxConverters(locale, { headingAnchors })}
      className={cn(
        'payload-richtext',
        {
          container: enableGutter,
          'max-w-none': !enableGutter,
          'mx-auto prose md:prose-md': enableProse,
        },
        className,
      )}
      {...rest}
    />
  )
}
