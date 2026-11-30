import AllMarket from '@/components/Home/AllMarket'
import Intro from '@/components/Home/Intro'

const Home = () => {
  return (
    <div className="mx-auto w-full max-w-[1400px]">
      <Intro />

      <div className="mt-2 sm:mt-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              All markets
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse listings across categories — wallet-to-wallet checkout.
            </p>
          </div>
        </div>

        <div className="mt-4">
          <AllMarket />
        </div>
      </div>
    </div>
  )
}

export default Home
