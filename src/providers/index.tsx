import React from 'react'

import { AnalyticsProvider } from './Analytics'

export type AnalyticsConfig = {
  gtmId?: string
  gtmScriptUrl?: string
}

export const Providers: React.FC<{
  children: React.ReactNode
  analyticsConfig?: AnalyticsConfig
}> = ({ children, analyticsConfig }) => {
  return <AnalyticsProvider config={analyticsConfig}>{children}</AnalyticsProvider>
}
