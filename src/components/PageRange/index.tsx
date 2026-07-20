import React from 'react'
import { useTranslations } from 'next-intl'

const defaultCollectionKeys = {
  posts: { plural: 'postPlural', singular: 'postSingular' } as const,
  'case-studies': { plural: 'caseStudyPlural', singular: 'caseStudySingular' } as const,
}

export const PageRange: React.FC<{
  className?: string
  collection?: keyof typeof defaultCollectionKeys
  collectionLabels?: {
    plural?: string
    singular?: string
  }
  currentPage?: number
  limit?: number
  totalDocs?: number
}> = (props) => {
  const {
    className,
    collection,
    collectionLabels: collectionLabelsFromProps,
    currentPage,
    limit,
    totalDocs,
  } = props
  const t = useTranslations('pageRange')

  let indexStart = (currentPage ? currentPage - 1 : 1) * (limit || 1) + 1
  if (totalDocs && indexStart > totalDocs) indexStart = 0

  let indexEnd = (currentPage || 1) * (limit || 1)
  if (totalDocs && indexEnd > totalDocs) indexEnd = totalDocs

  const collectionKeys = collection ? defaultCollectionKeys[collection] : undefined
  const plural = collectionLabelsFromProps?.plural ?? t(collectionKeys?.plural ?? 'docPlural')
  const singular =
    collectionLabelsFromProps?.singular ?? t(collectionKeys?.singular ?? 'docSingular')

  return (
    <div className={[className, 'font-semibold'].filter(Boolean).join(' ')}>
      {(typeof totalDocs === 'undefined' || totalDocs === 0) && t('noResults')}
      {typeof totalDocs !== 'undefined' &&
        totalDocs > 0 &&
        (indexStart > 0
          ? t('showing', {
              indexStart,
              indexEnd,
              totalDocs,
              label: totalDocs > 1 ? plural : singular,
            })
          : t('showingSimple', { totalDocs, label: totalDocs > 1 ? plural : singular }))}
    </div>
  )
}
