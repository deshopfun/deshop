import { Http } from '@/utils/http/http'
import { CircleDollarSign } from 'lucide-react'
import DocsMarkdownPage from '../DocsMarkdownPage'

const DocsFees = () => (
  <DocsMarkdownPage
    title="Fees"
    description="Platform fee structure and payment details"
    url={Http.fees_md}
    emptyHint="The fees document could not be loaded."
    icon={CircleDollarSign}
  />
)

export default DocsFees
