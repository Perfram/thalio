declare global {
  namespace NodeJS {
    interface ProcessEnv {
      PAYLOAD_SECRET: string
      DATABASE_URL: string
      NEXT_PUBLIC_SERVER_URL: string
      NEXT_PUBLIC_SITE_NAME?: string
      NEXT_PUBLIC_APP_STORE_URL?: string
      NEXT_PUBLIC_PLAY_STORE_URL?: string
      VERCEL_PROJECT_PRODUCTION_URL: string
      CRON_SECRET?: string
      PREVIEW_SECRET?: string
      REDIRECTS_SECRET?: string
      BETTER_AUTH_SECRET?: string
      GOOGLE_CLIENT_ID?: string
      GOOGLE_CLIENT_SECRET?: string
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
  }
}

// If this file has no import/export statements (i.e. is a script)
// convert it into a module by adding an empty export statement.
export {}
