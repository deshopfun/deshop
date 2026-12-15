import { Http } from '@/utils/http/http'
import { Share2 } from 'lucide-react'
import DocsMarkdownPage from '../DocsMarkdownPage'

const DocsReferral = () => (
  <DocsMarkdownPage
    title="Referral"
    description="Campaign share links and attribution — no affiliate payouts"
    url={Http.referral_md}
    emptyHint="The referral document could not be loaded."
    icon={Share2}
  />
)

export default DocsReferral
