import { ValidationError, type CollectionBeforeValidateHook } from 'payload'

import { countryOptions } from '@/blocks/Form/Country/options'
import { stateOptions } from '@/blocks/Form/State/options'
import type { Form } from '@/payload-types'

const COUNTRY_VALUES = new Set(countryOptions.map((option) => option.value))
const STATE_VALUES = new Set(stateOptions.map((option) => option.value))

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^\+\d{6,15}$/
const MAX_SUBMISSION_FIELDS = 100

const MAX_LENGTH_BY_TYPE: Record<string, number> = {
  checkbox: 10,
  country: 10,
  email: 254,
  number: 50,
  phone: 20,
  select: 500,
  state: 50,
  text: 500,
  textarea: 5000,
}

type ConfiguredField = {
  blockType: string
  name: string
  options?: { label: string; value: string; id?: string | null }[] | null
  required: boolean
}

function throwSubmissionError(path: string, message: string): never {
  throw new ValidationError({
    collection: 'form-submissions',
    errors: [{ path, message }],
  })
}

export const validateFormSubmission: CollectionBeforeValidateHook = async ({
  data,
  originalDoc,
  req,
}) => {
  if (!data) return data

  const rawForm = data.form ?? originalDoc?.form
  const formId =
    typeof rawForm === 'object' && rawForm !== null && 'id' in rawForm
      ? (rawForm as { id: unknown }).id
      : rawForm

  if (
    formId === undefined ||
    formId === null ||
    (typeof formId !== 'number' && typeof formId !== 'string') ||
    String(formId).trim() === ''
  ) {
    throwSubmissionError('form', 'A valid form ID is required.')
  }

  const form = (await req.payload.findByID({
    collection: 'forms',
    id: formId,
    depth: 0,
    disableErrors: true,
    req,
  })) as Form | null

  if (!form) {
    throwSubmissionError('form', 'Cannot create this submission because this form does not exist.')
  }

  const allowedFields = new Map<string, ConfiguredField>()
  for (const block of form.fields ?? []) {
    if (block.blockType === 'message') continue
    if (!('name' in block) || typeof block.name !== 'string' || !block.name.trim()) continue

    allowedFields.set(block.name, {
      blockType: block.blockType,
      name: block.name,
      options: 'options' in block ? block.options : undefined,
      required: Boolean(block.required),
    })
  }

  if (!Array.isArray(data.submissionData)) {
    throwSubmissionError('submissionData', 'Submission data must be an array of field values.')
  }

  if (
    data.submissionData.length > allowedFields.size ||
    data.submissionData.length > MAX_SUBMISSION_FIELDS
  ) {
    throwSubmissionError('submissionData', 'Too many fields in form submission.')
  }

  const seenFields = new Set<string>()
  const submittedValues = new Map<string, string>()
  const normalizedRows: { field: string; value: string; id?: string }[] = []

  for (let i = 0; i < data.submissionData.length; i++) {
    const row = data.submissionData[i]
    const rowPath = `submissionData.${i}`

    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      throwSubmissionError(rowPath, 'Invalid submission field entry.')
    }

    const rawFieldName = (row as { field?: unknown }).field
    if (typeof rawFieldName !== 'string' || !rawFieldName.trim()) {
      throwSubmissionError(`${rowPath}.field`, 'Field name is required.')
    }

    const fieldName = rawFieldName.trim()
    if (seenFields.has(fieldName)) {
      throwSubmissionError(`${rowPath}.field`, `Duplicate submission field "${fieldName}".`)
    }
    seenFields.add(fieldName)

    const fieldConfig = allowedFields.get(fieldName)
    if (!fieldConfig) {
      throwSubmissionError(`${rowPath}.field`, `Unexpected form field "${fieldName}".`)
    }

    const rawValue = (row as { value?: unknown }).value
    let strValue: string

    if (rawValue === null || rawValue === undefined) {
      strValue = ''
    } else if (typeof rawValue === 'string') {
      strValue = rawValue
    } else if (typeof rawValue === 'boolean') {
      strValue = rawValue ? 'true' : 'false'
    } else if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
      strValue = String(rawValue)
    } else {
      throwSubmissionError(`${rowPath}.value`, `Invalid value type for field "${fieldName}".`)
    }

    if (strValue.includes('\0')) {
      throwSubmissionError(`${rowPath}.value`, `Invalid characters in field "${fieldName}".`)
    }

    const maxLength = MAX_LENGTH_BY_TYPE[fieldConfig.blockType] ?? 500
    if (strValue.length > maxLength) {
      throwSubmissionError(
        `${rowPath}.value`,
        `Field "${fieldName}" exceeds maximum length of ${maxLength} characters.`,
      )
    }

    const trimmed = strValue.trim()
    let normalizedValue = strValue

    switch (fieldConfig.blockType) {
      case 'checkbox': {
        const lower = trimmed.toLowerCase()
        if (!['', 'true', 'false', 'on', '1', '0'].includes(lower)) {
          throwSubmissionError(`${rowPath}.value`, `Invalid checkbox value for "${fieldName}".`)
        }
        normalizedValue = lower === 'true' || lower === 'on' || lower === '1' ? 'true' : 'false'
        break
      }
      case 'email': {
        if (trimmed !== '') {
          if (/[\r\n]/.test(trimmed) || !EMAIL_PATTERN.test(trimmed)) {
            throwSubmissionError(`${rowPath}.value`, `Invalid email address for "${fieldName}".`)
          }
          normalizedValue = trimmed
        }
        break
      }
      case 'number': {
        if (trimmed !== '' && !Number.isFinite(Number(trimmed))) {
          throwSubmissionError(`${rowPath}.value`, `Invalid number for "${fieldName}".`)
        }
        normalizedValue = trimmed
        break
      }
      case 'phone': {
        if (trimmed !== '' && !PHONE_PATTERN.test(trimmed)) {
          throwSubmissionError(`${rowPath}.value`, `Invalid phone number for "${fieldName}".`)
        }
        normalizedValue = trimmed
        break
      }
      case 'select': {
        if (trimmed !== '') {
          const validOptions = new Set((fieldConfig.options ?? []).map((opt) => opt.value))
          if (!validOptions.has(trimmed)) {
            throwSubmissionError(`${rowPath}.value`, `Invalid option selected for "${fieldName}".`)
          }
          normalizedValue = trimmed
        }
        break
      }
      case 'country': {
        if (trimmed !== '' && !COUNTRY_VALUES.has(trimmed)) {
          throwSubmissionError(`${rowPath}.value`, `Invalid country selected for "${fieldName}".`)
        }
        normalizedValue = trimmed
        break
      }
      case 'state': {
        if (trimmed !== '' && !STATE_VALUES.has(trimmed)) {
          throwSubmissionError(`${rowPath}.value`, `Invalid state selected for "${fieldName}".`)
        }
        normalizedValue = trimmed
        break
      }
      default:
        break
    }

    submittedValues.set(fieldName, normalizedValue)
    const rowId = (row as { id?: unknown }).id
    normalizedRows.push({
      ...(typeof rowId === 'string' ? { id: rowId } : {}),
      field: fieldName,
      value: normalizedValue,
    })
  }

  for (const [fieldName, fieldConfig] of allowedFields) {
    if (!fieldConfig.required) continue
    const value = submittedValues.get(fieldName) ?? ''
    const isFilled = fieldConfig.blockType === 'checkbox' ? value === 'true' : value.trim() !== ''
    if (!isFilled) {
      throwSubmissionError('submissionData', `Field "${fieldName}" is required.`)
    }
  }

  return {
    ...data,
    submissionData: normalizedRows,
  }
}
