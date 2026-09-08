import { describe, expect, it } from 'vitest'

import {
  getPreferredSourceDeeplink,
  getPreferredSourceHostname,
} from '@/utilities/preferredSource'

describe('getPreferredSourceHostname', () => {
  it('strips protocol, path, and www', () => {
    expect(getPreferredSourceHostname('https://www.example.com/blog/post')).toBe('example.com')
  })

  it('keeps subdomains other than www', () => {
    expect(getPreferredSourceHostname('https://news.example.com')).toBe('news.example.com')
  })

  it('parses protocol-less values', () => {
    expect(getPreferredSourceHostname('www.example.com/path')).toBe('example.com')
  })
})

describe('getPreferredSourceDeeplink', () => {
  it('points at Google source preferences for the publication domain', () => {
    expect(getPreferredSourceDeeplink('https://www.example.com')).toBe(
      'https://www.google.com/preferences/source?q=example.com',
    )
  })
})
