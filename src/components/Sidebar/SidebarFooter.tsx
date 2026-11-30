import { useRouter } from 'next/router'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUserPresistStore } from '@/lib'
import { goCreateProduct } from '@/utils/authRoute'
import { useShallow } from 'zustand/react/shallow'

interface Props {
  collapsed?: boolean
}

const SidebarFooter = ({ collapsed = false }: Props) => {
  const router = useRouter()
  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
    }))
  )

  return (
    <div className={cn('p-3 border-t border-border', collapsed && 'px-2')}>
      <Button
        className={cn(
          'h-11 bg-sky-500 hover:bg-sky-600 text-white font-semibold gap-2',
          collapsed ? 'w-full px-0' : 'w-full'
        )}
        title="Create Product"
        onClick={() => goCreateProduct(router, isLogin)}
      >
        <Plus className="h-5 w-5 shrink-0" />
        {!collapsed && <span>Create Product</span>}
      </Button>
    </div>
  )
}

export default SidebarFooter
