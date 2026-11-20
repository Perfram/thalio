import { ValidationError } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { isAdminUser } from '@/access/isAdmin'
import { validateFormSubmission } from '@/hooks/validateFormSubmission'
import { isAllowedGtmScriptUrl, isValidGtmId } from '@/utilities/gtm'

describe('Access control (Critical #2)', () => {
  it('allows only unbanned admin users in isAdminUser', () => {
    expect(isAdminUser(null)).toBe(false)
    expect(isAdminUser(undefined)).toBe(false)
    expect(isAdminUser({ role: ['user'] })).toBe(false)
    expect(isAdminUser({ role: 'user' })).toBe(false)
    expect(isAdminUser({ role: ['admin'], banned: true })).toBe(false)
    expect(isAdminUser({ role: ['admin'] })).toBe(true)
    expect(isAdminUser({ role: ['user', 'admin'] })).toBe(true)
    expect(isAdminUser({ role: 'user, admin' })).toBe(true)
  })

  it('denies non-admin authenticated users in authenticated and authenticatedOrPublished', () => {
    const regularUserReq = { req: { user: { id: 2, role: ['user'] } } } as never
    const adminUserReq = { req: { user: { id: 1, role: ['admin'] } } } as never

    expect(authenticated(regularUserReq)).toBe(false)
    expect(authenticated(adminUserReq)).toBe(true)

    expect(authenticatedOrPublished(regularUserReq)).toEqual({
      _status: { equals: 'published' },
    })
    expect(authenticatedOrPublished(adminUserReq)).toBe(true)
  })
})

describe('GTM validation (Critical #2)', () => {
  it('validates GTM container IDs', () => {
    expect(isValidGtmId('GTM-ABC1234')).toBe(true)
    expect(isValidGtmId('"><script>alert(1)</script>')).toBe(false)
  })

  it('allows only HTTPS Google Tag Manager or first-party subdomain script URLs', () => {
    const siteUrl = 'https://thaliodive.com'
    expect(isAllowedGtmScriptUrl('https://www.googletagmanager.com/gtm.js', siteUrl)).toBe(true)
    expect(isAllowedGtmScriptUrl('https://tag.thaliodive.com/gtm.js', siteUrl)).toBe(true)
    expect(isAllowedGtmScriptUrl('https://evil.example.com/gtm.js', siteUrl)).toBe(false)
    expect(isAllowedGtmScriptUrl('http://tag.thaliodive.com/gtm.js', siteUrl)).toBe(false)
    expect(isAllowedGtmScriptUrl('javascript:alert(1)', siteUrl)).toBe(false)
  })
})

describe('validateFormSubmission hook (Medium #9)', () => {
  const mockForm = {
    id: 10,
    title: 'Contact',
    fields: [
      { blockType: 'text', name: 'fullName', required: true },
      { blockType: 'email', name: 'email', required: true },
      { blockType: 'phone', name: 'phone', required: false },
      {
        blockType: 'select',
        name: 'role',
        required: false,
        options: [{ label: 'Dive Center', value: 'center' }],
      },
      { blockType: 'checkbox', name: 'consent', required: true },
      { blockType: 'message', message: null },
    ],
  }

  function buildHookArgs(data: Record<string, unknown>) {
    return {
      collection: { slug: 'form-submissions' },
      context: {},
      data,
      operation: 'create',
      req: {
        payload: {
          findByID: vi.fn().mockResolvedValue(mockForm),
        },
      },
    } as never
  }

  it('accepts valid submissions and normalizes primitive values', async () => {
    const result = await validateFormSubmission(
      buildHookArgs({
        form: 10,
        submissionData: [
          { field: 'fullName', value: 'Jane Diver' },
          { field: 'email', value: 'jane@thaliodive.com' },
          { field: 'phone', value: '+34612345678' },
          { field: 'role', value: 'center' },
          { field: 'consent', value: true },
        ],
      }),
    )

    expect(result).toEqual({
      form: 10,
      submissionData: [
        { field: 'fullName', value: 'Jane Diver' },
        { field: 'email', value: 'jane@thaliodive.com' },
        { field: 'phone', value: '+34612345678' },
        { field: 'role', value: 'center' },
        { field: 'consent', value: 'true' },
      ],
    })
  })

  it('rejects unknown fields, missing required fields, and invalid formats', async () => {
    await expect(
      validateFormSubmission(
        buildHookArgs({
          form: 10,
          submissionData: [{ field: 'injectedField', value: 'bad' }],
        }),
      ),
    ).rejects.toMatchObject({
      data: {
        errors: [expect.objectContaining({ message: expect.stringMatching(/Unexpected form field/) })],
      },
    } satisfies Partial<ValidationError>)

    await expect(
      validateFormSubmission(
        buildHookArgs({
          form: 10,
          submissionData: [
            { field: 'fullName', value: 'Jane' },
            { field: 'email', value: 'not-an-email' },
            { field: 'consent', value: true },
          ],
        }),
      ),
    ).rejects.toMatchObject({
      data: {
        errors: [expect.objectContaining({ message: expect.stringMatching(/Invalid email address/) })],
      },
    } satisfies Partial<ValidationError>)

    await expect(
      validateFormSubmission(
        buildHookArgs({
          form: 10,
          submissionData: [
            { field: 'fullName', value: 'Jane' },
            { field: 'email', value: 'jane@thaliodive.com' },
            { field: 'consent', value: false },
          ],
        }),
      ),
    ).rejects.toMatchObject({
      data: {
        errors: [expect.objectContaining({ message: expect.stringMatching(/Field "consent" is required/) })],
      },
    } satisfies Partial<ValidationError>)
  })
})
