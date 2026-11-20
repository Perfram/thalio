/**
 * Chooses where media uploads go.
 *
 * No bucket: Payload keeps writing to `public/media`.
 * `R2_BUCKET`: Cloudflare R2 through the S3 API.
 * `S3_BUCKET`: AWS S3, Supabase Storage S3 API, or any S3-compatible endpoint.
 */
export type MediaStorageEnv = {
  R2_BUCKET?: string
  R2_ENDPOINT?: string
  R2_ACCESS_KEY_ID?: string
  R2_SECRET_ACCESS_KEY?: string
  R2_PUBLIC_URL?: string
  S3_BUCKET?: string
  S3_REGION?: string
  S3_ACCESS_KEY_ID?: string
  S3_SECRET_ACCESS_KEY?: string
  S3_ENDPOINT?: string
  S3_PUBLIC_URL?: string
}

export type ResolvedMediaStorage = {
  provider: 'r2' | 's3'
  bucket: string
  /** Origin used in stored file URLs. Unset files are served through Payload. */
  publicUrl?: string
  config: {
    credentials: { accessKeyId: string; secretAccessKey: string }
    region: string
    endpoint?: string
    forcePathStyle?: boolean
  }
}

function required(value: string | undefined, key: string, why: string): string {
  if (!value) throw new Error(`${key} is required ${why}`)
  return value
}

function publicOrigin(value: string | undefined): string | undefined {
  if (!value) return undefined
  return value.replace(/\/$/, '')
}

/**
 * When using Supabase Storage's S3 endpoint (`https://<ref>.storage.supabase.co/storage/v1/s3`
 * or `<origin>/storage/v1/s3`), automatically derive its public CDN bucket URL
 * (`https://<ref>.supabase.co/storage/v1/object/public/<bucket>`) if `S3_PUBLIC_URL`
 * wasn't explicitly set.
 */
export function deriveSupabasePublicUrl(
  endpoint: string | undefined,
  bucket: string | undefined,
): string | undefined {
  if (!endpoint || !bucket) return undefined

  try {
    const url = new URL(endpoint)
    const normalizedPath = url.pathname.replace(/\/$/, '')
    if (normalizedPath !== '/storage/v1/s3') return undefined

    const publicHost = url.hostname.endsWith('.storage.supabase.co')
      ? url.hostname.replace('.storage.supabase.co', '.supabase.co')
      : url.host

    return `${url.protocol}//${publicHost}/storage/v1/object/public/${encodeURIComponent(bucket)}`
  } catch {
    return undefined
  }
}

export function resolveMediaStorage(source: MediaStorageEnv): ResolvedMediaStorage | null {
  if (source.R2_BUCKET && source.S3_BUCKET) {
    throw new Error('Set R2_BUCKET or S3_BUCKET, not both. Uploads can only use one bucket.')
  }

  if (source.R2_BUCKET) {
    const endpoint = required(source.R2_ENDPOINT, 'R2_ENDPOINT', 'for Cloudflare R2')
    const accessKeyId = required(source.R2_ACCESS_KEY_ID, 'R2_ACCESS_KEY_ID', 'for Cloudflare R2')
    const secretAccessKey = required(
      source.R2_SECRET_ACCESS_KEY,
      'R2_SECRET_ACCESS_KEY',
      'for Cloudflare R2',
    )

    return {
      provider: 'r2',
      bucket: source.R2_BUCKET,
      publicUrl: publicOrigin(source.R2_PUBLIC_URL),
      config: {
        credentials: { accessKeyId, secretAccessKey },
        // R2 requires region "auto" and path-style addressing.
        region: 'auto',
        endpoint,
        forcePathStyle: true,
      },
    }
  }

  if (source.S3_BUCKET) {
    const region = required(source.S3_REGION, 'S3_REGION', 'for S3')
    const accessKeyId = required(source.S3_ACCESS_KEY_ID, 'S3_ACCESS_KEY_ID', 'for S3')
    const secretAccessKey = required(source.S3_SECRET_ACCESS_KEY, 'S3_SECRET_ACCESS_KEY', 'for S3')
    const endpoint = source.S3_ENDPOINT
    const publicUrl =
      publicOrigin(source.S3_PUBLIC_URL) ?? deriveSupabasePublicUrl(endpoint, source.S3_BUCKET)

    return {
      provider: 's3',
      bucket: source.S3_BUCKET,
      publicUrl,
      config: {
        credentials: { accessKeyId, secretAccessKey },
        region,
        ...(endpoint
          ? {
              endpoint,
              // Path-style is required by Supabase Storage S3, MinIO, and most S3-compatible services.
              forcePathStyle: true,
            }
          : {}),
      },
    }
  }

  return null
}
