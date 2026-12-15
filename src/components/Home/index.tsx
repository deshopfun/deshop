import HomeHero from '@/components/Home/HomeHero'
import HomeAisleNav from '@/components/Home/HomeAisleNav'
import HomeShelf from '@/components/Home/HomeShelf'
import HomeGuidesBand from '@/components/Home/HomeGuidesBand'
import FeaturedRail from '@/components/Home/FeaturedRail'
import AiAdvisor from '@/components/Home/AiAdvisor'
import StoryRail from '@/components/Home/StoryRail'
import UpdatesRail from '@/components/Home/UpdatesRail'

/**
 * C-end mall home: compact hero → advisor → aisles → shelves → content rails.
 */
const Home = () => {
  return (
    <div className="flex w-full min-w-0 flex-col gap-10 sm:gap-12 lg:gap-14">
      <HomeHero />

      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-10 sm:gap-12 lg:gap-14">
        <AiAdvisor />

        <FeaturedRail />

        <HomeAisleNav />

        <HomeShelf
          title="Gift cards"
          subtitle="Steam, PSN, App Store and retail prepaid — wallet to wallet."
          aisleId="gift-cards"
          href="/explore?type=gift-cards"
        />

        <HomeShelf
          title="Game top-up"
          subtitle="Crystals, VP, and in-game currency for the titles you play."
          aisleId="game-top-up"
          href="/explore?type=game-top-up"
          tone="sand"
        />

        <HomeShelf
          title="Subscriptions"
          subtitle="Streaming, software, and membership renewals."
          aisleId="subscriptions"
          href="/explore?type=subscriptions"
        />

        <HomeGuidesBand />

        <HomeShelf
          title="Picked this week"
          subtitle="Home shelf pins and fresh listings across every aisle."
          href="/explore"
          tone="ink"
          limit={8}
          preferHomeBoost
        />

        <StoryRail />
        <UpdatesRail />
      </div>
    </div>
  )
}

export default Home