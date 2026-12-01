import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { Loader2 } from 'lucide-react'

/** `/docs` hub — send readers to Privacy as the default legal doc. */
const Docs = () => {
  const router = useRouter()

  useEffect(() => {
    void router.replace('/docs/privacy-policy')
  }, [router])

  return (
    <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin" />
      <span className="text-sm">Opening docs…</span>
    </div>
  )
}

export default Docs
