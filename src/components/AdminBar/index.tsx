'use client'

import type { PayloadAdminBarProps, PayloadMeUser } from '@payloadcms/admin-bar'

import { cn } from '@/utilities/ui'
import { useSelectedLayoutSegments } from 'next/navigation'
import { PayloadAdminBar } from '@payloadcms/admin-bar'
import { Waves } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import './index.scss'

import { getClientSideURL } from '@/utilities/getURL'

const baseClass = 'admin-bar'

const collectionLabels = {
  pages: {
    plural: 'Pages',
    singular: 'Page',
  },
  posts: {
    plural: 'Posts',
    singular: 'Post',
  },
  projects: {
    plural: 'Projects',
    singular: 'Project',
  },
}

const Title: React.FC = () => (
  <span className="flex items-center gap-1.5 font-heading font-semibold tracking-wide text-accent-400">
    Thalio
  </span>
)

export const AdminBar: React.FC<{
  adminBarProps?: PayloadAdminBarProps
}> = (props) => {
  const { adminBarProps } = props || {}
  const segments = useSelectedLayoutSegments()
  const [show, setShow] = useState(false)
  const collection = (
    collectionLabels[segments?.[1] as keyof typeof collectionLabels] ? segments[1] : 'pages'
  ) as keyof typeof collectionLabels
  const router = useRouter()

  const onAuthChange = React.useCallback((user: PayloadMeUser) => {
    setShow(Boolean(user?.id))
  }, [])

  // Reserves space (via the `--admin-bar-h` CSS variable) so the fixed
  // header and page content offset below this bar instead of being covered
  // by it. See `body.has-admin-bar` in globals.css.
  useEffect(() => {
    document.body.classList.toggle('has-admin-bar', show)
    return () => {
      document.body.classList.remove('has-admin-bar')
    }
  }, [show])

  return (
    <div
      className={cn(
        baseClass,
        'fixed inset-x-0 top-0 z-60 h-8 bg-secondary-950 text-primary-50 shadow-[0_2px_20px_rgb(0_38_81/0.35)]',
        {
          block: show,
          hidden: !show,
        },
      )}
    >
      <div className="container flex h-full items-center">
        <PayloadAdminBar
          {...adminBarProps}
          className="py-2 text-primary-100"
          classNames={{
            controls: 'font-medium text-primary-100',
            logo: 'text-primary-100',
            user: 'text-primary-100',
          }}
          cmsURL={getClientSideURL()}
          collectionSlug={collection}
          collectionLabels={{
            plural: collectionLabels[collection]?.plural || 'Pages',
            singular: collectionLabels[collection]?.singular || 'Page',
          }}
          logo={<Title />}
          onAuthChange={onAuthChange}
          onPreviewExit={() => {
            fetch('/next/exit-preview').then(() => {
              router.push('/')
              router.refresh()
            })
          }}
          style={{
            backgroundColor: 'transparent',
            padding: 0,
            position: 'relative',
            zIndex: 'unset',
          }}
        />
      </div>
    </div>
  )
}
