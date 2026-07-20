'use client'

import { Button } from '@/components/ui/button'
import { Check, Link2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

type Props = {
  url: string
  title: string
}

const iconButtonClass =
  'border-border bg-background hover:bg-muted hover:text-foreground p-2.5 h-auto rounded-lg size-auto'

export const ShareButtons: React.FC<Props> = ({ url, title }) => {
  const t = useTranslations('blog.post')
  const [copied, setCopied] = useState(false)

  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)

  const links = [
    {
      label: t('shareFacebook'),
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M24 12c0-6.63-5.375-12-12-12C5.37 0 0 5.37 0 12c0 5.988 4.387 10.953 10.125 11.852V15.47H7.078V12h3.047V9.356c0-3.006 1.789-4.667 4.53-4.667 1.314 0 2.689.234 2.689.234v2.953h-1.516c-1.488 0-1.953.926-1.953 1.875V12h3.328l-.535 3.469h-2.793v8.383C19.609 22.952 24 17.987 24 11.999z"
            fill="currentColor"
          />
        </svg>
      ),
    },
    {
      label: t('shareX'),
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M11.791 2.188 8.46 5.996 5.58 2.188H1.408l4.984 6.518-4.723 5.399H3.69l3.646-4.166 3.187 4.166h4.068l-5.196-6.87 4.417-5.047zm-.71 10.707L3.77 3.335h1.2l7.23 9.56z"
            fill="currentColor"
          />
        </svg>
      ),
    },
    {
      label: t('shareLinkedIn'),
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M13.633 13.633h-2.37V9.92c0-.885-.017-2.025-1.234-2.025-1.235 0-1.424.965-1.424 1.96v3.778h-2.37V5.998H8.51v1.043h.031a2.5 2.5 0 0 1 2.246-1.233c2.403 0 2.846 1.58 2.846 3.637zM3.56 4.954a1.376 1.376 0 1 1 0-2.751 1.376 1.376 0 0 1 0 2.751m1.185 8.679H2.372V5.998h2.373zM14.815.001H1.18A1.17 1.17 0 0 0 0 1.154v13.691A1.17 1.17 0 0 0 1.18 16h13.635A1.17 1.17 0 0 0 16 14.845V1.153A1.17 1.17 0 0 0 14.815 0"
            fill="currentColor"
          />
        </svg>
      ),
    },
    {
      label: t('shareReddit'),
      href: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16" fill="currentColor" />
          <path
            d="M13.322 8.076a1.169 1.169 0 0 0-1.974-.839c-.802-.572-1.898-.944-3.12-.992l.535-2.499 1.736.372a.83.83 0 1 0 .83-.868.83.83 0 0 0-.744.468l-1.936-.41a.2.2 0 0 0-.153.028.2.2 0 0 0-.086.134l-.59 2.785c-1.24.038-2.356.41-3.167.992a1.17 1.17 0 0 0-.81-.325 1.162 1.162 0 0 0-.477 2.223 2 2 0 0 0-.029.352c0 1.793 2.089 3.253 4.664 3.253s4.664-1.45 4.664-3.253q0-.178-.029-.352c.4-.182.687-.592.687-1.069m-7.993.83a.83.83 0 1 1 .83.83.824.824 0 0 1-.83-.83m4.645 2.203c-.572.572-1.66.61-1.974.61-.324 0-1.411-.047-1.974-.61a.213.213 0 0 1 0-.305.213.213 0 0 1 .305 0c.362.362 1.125.486 1.669.486s1.316-.124 1.669-.486a.213.213 0 0 1 .305 0 .23.23 0 0 1 0 .305m-.152-1.364a.83.83 0 1 1 .83-.83c0 .449-.372.83-.83.83"
            fill="var(--background)"
          />
        </svg>
      ),
    },
  ]

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard may be unavailable; fail silently.
    }
  }

  return (
    <div className="border border-border rounded-xl p-5 flex flex-col gap-3">
      <p className="text-base font-medium text-foreground">{t('share')}</p>
      <div className="flex items-center gap-2 flex-wrap">
        {links.map((link) => (
          <Button
            key={link.label}
            asChild
            variant="outline"
            size="clear"
            className={iconButtonClass}
            title={link.label}
          >
            <a href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.label}>
              {link.icon}
            </a>
          </Button>
        ))}
        <Button
          type="button"
          variant="outline"
          size="clear"
          className={iconButtonClass}
          title={copied ? t('linkCopied') : t('copyLink')}
          aria-label={copied ? t('linkCopied') : t('copyLink')}
          onClick={handleCopy}
        >
          {copied ? <Check className="size-4" /> : <Link2 className="size-4" />}
        </Button>
      </div>
    </div>
  )
}
