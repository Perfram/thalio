import { PostSidebarCTA } from '@/components/Post/PostSidebarCTA'
import { ShareButtons } from '@/components/Post/ShareButtons'
import { SummarizeWithAI } from '@/components/Post/SummarizeWithAI'
import { TableOfContents } from '@/components/Post/TableOfContents'
import type { TocHeading } from '@/utilities/extractHeadings'
import { getTranslations } from 'next-intl/server'

type Props = {
  headings: TocHeading[]
  shareUrl: string
  title: string
}

export const PostSidebar: React.FC<Props> = async ({ headings, shareUrl, title }) => {
  const t = await getTranslations('blog.post')

  return (
    <aside className="lg:col-span-3 col-span-12 lg:order-2 order-1 lg:sticky lg:top-24">
      <div className="flex flex-col gap-5">
        <PostSidebarCTA />
        <TableOfContents headings={headings} title={t('tableOfContents')} />
        <SummarizeWithAI url={shareUrl} title={title} />
        <div className="hidden lg:block">
          <ShareButtons url={shareUrl} title={title} />
        </div>
      </div>
    </aside>
  )
}
