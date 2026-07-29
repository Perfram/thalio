'use client'

import type { Control, FieldErrorsImpl } from 'react-hook-form'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import React, { useState } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslations } from 'next-intl'

import { Error } from '../Error'
import { Width } from '../Width'
import { dialCodeOptions, formatPhoneValue } from './options'

export type PhoneField = {
  blockName?: string
  blockType: 'phone'
  label?: string
  name: string
  placeholder?: string
  required?: boolean
  width?: number
}

type PhoneValueParts = {
  country: string
  number: string
}

function parseStoredValue(value: unknown): PhoneValueParts {
  if (typeof value !== 'string' || !value) {
    return { country: '', number: '' }
  }

  const match = dialCodeOptions
    .slice()
    .sort((a, b) => b.dialCode.length - a.dialCode.length)
    .find((option) => value.startsWith(option.dialCode))

  if (!match) {
    return { country: '', number: value.replace(/\D/g, '') }
  }

  return {
    country: match.value,
    number: value.slice(match.dialCode.length),
  }
}

export const Phone: React.FC<
  PhoneField & {
    control: Control
    errors: Partial<FieldErrorsImpl>
  }
> = ({ name, control, errors, label, placeholder, required, width }) => {
  const t = useTranslations('forms')

  return (
    <Width width={width}>
      <Label htmlFor={name}>
        {label}
        {required && (
          <span className="required">
            * <span className="sr-only">{t('requiredIndicator')}</span>
          </span>
        )}
      </Label>
      <Controller
        control={control}
        defaultValue=""
        name={name}
        render={({ field: { onChange, value } }) => (
          <PhoneInputs
            id={name}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            value={typeof value === 'string' ? value : ''}
          />
        )}
        rules={{
          validate: (value) => {
            if (!value) return required ? t('requiredField') : true
            if (value === 'incomplete' || !/^\+\d{6,15}$/.test(value)) return t('phoneInvalid')
            return true
          },
        }}
      />
      {errors[name] && <Error name={name} />}
    </Width>
  )
}

const PhoneInputs: React.FC<{
  id: string
  onChange: (value: string) => void
  placeholder?: string
  required?: boolean
  value: string
}> = ({ id, onChange, placeholder, required, value }) => {
  const t = useTranslations('forms')
  // Local state is source of truth so shared dial codes (+1, etc.) keep the chosen country.
  const [parts, setParts] = useState<PhoneValueParts>(() => parseStoredValue(value))

  const update = (next: PhoneValueParts) => {
    setParts(next)
    const formatted = formatPhoneValue(next.country, next.number)
    if (formatted) {
      onChange(formatted)
      return
    }
    // Keep a non-empty sentinel so incomplete entries fail validation instead of submitting empty.
    onChange(next.country || next.number.trim() ? 'incomplete' : '')
  }

  return (
    <div className="flex">
      <Select
        onValueChange={(country) => update({ ...parts, country })}
        value={parts.country || undefined}
      >
        <SelectTrigger
          aria-label={t('phoneCountryCode')}
          className="w-22 shrink-0 border-r-0 rounded-r-none"
          id={`${id}-country`}
        >
          <SelectValue placeholder={t('phoneCountryCodePlaceholder')} />
        </SelectTrigger>
        <SelectContent>
          {dialCodeOptions.map(({ dialCode, label: optionLabel, value: optionValue }) => (
            <SelectItem key={optionValue} textValue={optionLabel} value={optionValue}>
              <span className="flex items-center gap-2">
                <span className="tabular-nums">{dialCode}</span>
                <span className="text-muted-foreground in-data-[slot=select-value]:hidden">
                  {optionLabel.replace(` (${dialCode})`, '')}
                </span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        aria-required={required}
        autoComplete="tel-national"
        className="min-w-0 flex-1 rounded-l-none"
        id={id}
        inputMode="tel"
        onChange={(event) => update({ ...parts, number: event.target.value })}
        placeholder={placeholder || t('phonePlaceholder')}
        type="tel"
        value={parts.number}
      />
    </div>
  )
}
