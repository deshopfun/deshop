import Link from 'next/link'
import { HOME_CATEGORY_STRIP_IDS, buildExploreCategoryHref, findCategoryById } from '@/packages/constants'
import { GetImgSrcByProductType } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'

/** Xiaomi/Temu-style quick aisle entry under the hero. */
const HomeAisleNav = () => {
  const aisles = HOME_CATEGORY_STRIP_IDS.map((id) => findCategoryById(id)).filter(Boolean)

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">Shop by aisle</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Jump straight into what you need</p>
        </div>
        <Link
          href="/explore"
          className="text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
        >
          All aisles
        </Link>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-4 sm:overflow-visible lg:grid-cols-8">
        {aisles.map((node) =>
          node ? (
            <Link
              key={node.id}
              href={buildExploreCategoryHref(node.id)}
              className="group relative min-w-[6.75rem] shrink-0 overflow-hidden rounded-2xl outline-none ring-offset-background transition duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-sky-500 sm:min-w-0"
            >
              <div className="relative aspect-[5/4] overflow-hidden bg-slate-900">
                <RemoteImage
                  src={GetImgSrcByProductType(node.id)}
                  alt=""
                  fill
                  sizes="140px"
                  className="object-cover opacity-90 transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <p className="absolute inset-x-0 bottom-0 px-2.5 pb-2.5 text-[12px] font-semibold leading-tight text-white">
                  {node.label}
                </p>
              </div>
            </Link>
          ) : null
        )}
      </div>
    </section>
  )
}

export default HomeAisleNav
