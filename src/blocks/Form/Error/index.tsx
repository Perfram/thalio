'use client'

import * as React from 'react'
import { useFormContext } from 'react-hook-form'
import { useTranslations } from 'next-intl'

export const Error = ({ name }: { name: string }) => {
  const {
    formState: { errors },
  } = useFormContext()
  const t = useTranslations('forms')
  return (
    <div className="mt-2 text-red-500 text-sm">
      {(errors[name]?.message as string) || t('requiredField')}
    </div>
  )
}
