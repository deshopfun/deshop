import Link from 'next/link'
import { PRODUCT_TYPE } from '@/packages/constants'
import { GetImgSrcByProductType } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { ArrowRight } from 'lucide-react'

const FEATURED_TYPES = [
  PRODUCT_TYPE.OPENSOURCE,
  PRODUCT_TYPE.AI,
  PRODUCT_TYPE.DEVTOOLS,
  PRODUCT_TYPE.DEFI,
  PRODUCT_TYPE.PAYMENTS,
  PRODUCT_TYPE.SECURITY,
  PRODUCT_TYPE.PRODUCTIVITY,
  PRODUCT_TYPE.DATA,
]

const CategoryStrip = () => {
  const entries = Object.entries(PRODUCT_TYPE).filter(([, value]) => FEATURED_TYPES.includes(value))

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Shop by category
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Find the right shelf for your product — or discover something new.
          </p>
        </div>
        <Link
          href="/explore"
          className="hidden items-center gap-1 text-sm font-medium text-sky-600 hover:underline sm:inline-flex dark:text-sky-400"
        >
          All categories
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-4 sm:overflow-visible lg:grid-cols-8">
        {entries.map(([key, value]) => (
          <Link
            key={key}
            href={`/explore?type=${key}`}
            className="group relative min-w-[7.5rem] shrink-0 overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-500/40 hover:shadow-md sm:min-w-0"
          >
            <div className="relative aspect-[5/4] overflow-hidden">
              <RemoteImage
                src={GetImgSrcByProductType(value)}
                alt=""
                fill
                sizes="120px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
              <p className="absolute inset-x-0 bottom-0 px-2.5 pb-2.5 text-xs font-semibold leading-tight text-white">
                {value}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default CategoryStrip
