'use client'

import { useSyncExternalStore } from 'react'

export type AppStoreTarget = 'appStore' | 'googlePlay' | 'both'

function detectAppStoreTarget(): AppStoreTarget {
  if (typeof navigator === 'undefined') return 'both'

  const ua = navigator.userAgent

  if (/android/i.test(ua)) return 'googlePlay'
  // iPhone, iPad, iPod, or Mac (incl. iPadOS desktop UA)
  if (/iPhone|iPad|iPod|Macintosh/i.test(ua)) return 'appStore'

  return 'both'
}

function subscribe() {
  return () => {}
}

/**
 * Returns which store CTA(s) to show based on the visitor's OS.
 * SSR / unknown desktop → both; Apple → App Store; Android → Google Play.
 */
export function useAppStoreTarget(): AppStoreTarget {
  return useSyncExternalStore(subscribe, detectAppStoreTarget, () => 'both' as const)
}
