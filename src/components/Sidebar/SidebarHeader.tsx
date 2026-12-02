import { SiteLogo } from '@/components/Logo/SiteLogo'
import { cn } from '@/lib/utils'

interface Props {
  collapsed?: boolean
}

const SidebarHeader = ({ collapsed = false }: Props) => {
  return (
    <div className={cn('border-b border-border p-3', collapsed && 'px-2')}>
      <div className={cn('flex items-center', collapsed ? 'justify-center' : 'justify-between')}>
        <SiteLogo collapsed={collapsed} />
      </div>
    </div>
  )
}

export default SidebarHeader
