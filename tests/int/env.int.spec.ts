import { describe, expect, it } from 'vitest'

import { parseEnv } from '@/lib/env'
import { resolveMediaStorage } from '@/lib/media-storage'

const valid = {
  DATABASE_URL: 'postgresql://postgres:postgres@127.0.0.1:5432/payload',
  PAYLOAD_SECRET: 'secret',
}

describe('parseEnv', () => {
  it('accepts the required variables and ignores blank optionals', () => {
    const env = parseEnv({
      ...valid,
      PREVIEW_SECRET: '   ',
      R2_BUCKET: '',
    })

    expect(env.DATABASE_URL).toBe(valid.DATABASE_URL)
    expect(env.PAYLOAD_SECRET).toBe('secret')
    expect(env.PREVIEW_SECRET).toBeUndefined()
    expect(env.R2_BUCKET).toBeUndefined()
  })

  it('names DATABASE_URL when it is missing', () => {
    expect(() => parseEnv({ PAYLOAD_SECRET: 'secret' })).toThrow(/DATABASE_URL/)
  })

  it('names PAYLOAD_SECRET when it is blank', () => {
    expect(() => parseEnv({ ...valid, PAYLOAD_SECRET: '  ' })).toThrow(/PAYLOAD_SECRET/)
  })

  it('rejects a public origin that is not a URL', () => {
    expect(() => parseEnv({ ...valid, NEXT_PUBLIC_SERVER_URL: 'localhost:3000' })).toThrow(
      /NEXT_PUBLIC_SERVER_URL/,
    )
  })
})

describe('resolveMediaStorage', () => {
  it('stays on local disk when no bucket is set', () => {
    expect(resolveMediaStorage({})).toBeNull()
  })

  it('configures Cloudflare R2 and strips a trailing slash from the public URL', () => {
    const storage = resolveMediaStorage({
      R2_BUCKET: 'thalio-media',
      R2_ENDPOINT: 'https://example.r2.cloudflarestorage.com',
      R2_ACCESS_KEY_ID: 'key',
      R2_SECRET_ACCESS_KEY: 'secret',
      R2_PUBLIC_URL: 'https://media.example.com/',
    })

    expect(storage).toMatchObject({
      provider: 'r2',
      bucket: 'thalio-media',
      publicUrl: 'https://media.example.com',
      config: {
        region: 'auto',
        forcePathStyle: true,
        endpoint: 'https://example.r2.cloudflarestorage.com',
      },
    })
  })

  it('requires the R2 endpoint and credentials once a bucket is set', () => {
    expect(() => resolveMediaStorage({ R2_BUCKET: 'thalio-media' })).toThrow(/R2_ENDPOINT/)
  })

  it('configures S3 and uses path-style addressing when an endpoint is set', () => {
    const storage = resolveMediaStorage({
      S3_BUCKET: 'thalio-media',
      S3_REGION: 'eu-central-1',
      S3_ACCESS_KEY_ID: 'key',
      S3_SECRET_ACCESS_KEY: 'secret',
      S3_ENDPOINT: 'https://s3.example.com',
    })

    expect(storage).toMatchObject({
      provider: 's3',
      bucket: 'thalio-media',
      config: {
        region: 'eu-central-1',
        endpoint: 'https://s3.example.com',
        forcePathStyle: true,
      },
    })
  })

  it('refuses to pick a bucket when both providers are configured', () => {
    expect(() =>
      resolveMediaStorage({
        R2_BUCKET: 'a',
        R2_ENDPOINT: 'https://example.r2.cloudflarestorage.com',
        R2_ACCESS_KEY_ID: 'key',
        R2_SECRET_ACCESS_KEY: 'secret',
        S3_BUCKET: 'b',
        S3_REGION: 'eu-central-1',
        S3_ACCESS_KEY_ID: 'key',
        S3_SECRET_ACCESS_KEY: 'secret',
      }),
    ).toThrow(/not both/)
  })
})
