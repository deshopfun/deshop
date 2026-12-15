import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'
import { RouteType } from '@/utils/types'

// SSR pages: static import so server HTML matches the first client render.
import Home from '@/components/Home'
import Welcome from '../Welcome'
import Explore from '@/components/Explore'
import Live from '@/components/Live'
import ProfileDetails from '@/components/Profile/id'
import Support from '@/components/Support'
import Ops from '@/components/Ops'
import CollectionPage from '@/components/Collection'
import ProductDetails from '@/components/Product/id'
import DocsFees from '@/components/Docs/Fees'
import DocsReferral from '@/components/Docs/Referral'
import DocsPrivacyPolicy from '@/components/Docs/PrivacyPolicy'
import DocsTermsAndConditions from '@/components/Docs/TermsAndConditions'
import Blockchain from '@/components/Blockchain'
import Search from '@/components/Search'
import StoryDetails from '@/components/Story/id'
import PaymentsCompare from '@/components/Compare/Payments'
import OpenSourceCompare from '@/components/Compare/OpenSource'

const PageLoading = () => (
  <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
    Loading…
  </div>
)

function lazyPage(loader: () => Promise<{ default: ComponentType<object> }>) {
  return dynamic(loader, {
    ssr: false,
    loading: () => <PageLoading />,
  })
}

// Auth / app pages: client-only chunks (no SSR HTML to mismatch).
const Login = lazyPage(() => import('@/components/Login'))
const Register = lazyPage(() => import('@/components/Register'))
const EmailConfirm = lazyPage(() => import('@/components/EmailConfirm'))
const Notification = lazyPage(() => import('@/components/Notification'))
const Chat = lazyPage(() => import('@/components/Chat'))
const Create = lazyPage(() => import('@/components/Create'))
const Cart = lazyPage(() => import('@/components/Cart'))
const Checkout = lazyPage(() => import('@/components/Checkout'))
const CheckoutDetails = lazyPage(() => import('@/components/Checkout/id'))
const PaymentDetails = lazyPage(() => import('@/components/Payment/id'))
const Collect = lazyPage(() => import('@/components/Collect'))
const Following = lazyPage(() => import('@/components/Following'))
const History = lazyPage(() => import('@/components/History'))
const OrderDetails = lazyPage(() => import('@/components/Order/id'))
const Manage = lazyPage(() => import('@/components/Manage'))
const ManageDetails = lazyPage(() => import('@/components/Manage/id'))
const ReportProductDetails = lazyPage(() => import('@/components/Report/Products/id'))

export const routes: RouteType[] = [
  {
    path: '/',
    name: 'Home',
    title: 'Home',
    description:
      'Buy virtual goods with crypto on Deshop — gift cards, game top-ups, U-cards, subscriptions, and wallet-to-wallet checkout.',
    Component: Home,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/welcome',
    name: 'Welcome',
    title: 'How DeShop works',
    description:
      'Learn how buyers and sellers use DeShop — browse digital goods, pay wallet to wallet, and complete orders without custodial funds.',
    Component: Welcome,
    enableSidebar: false,
    enableHomeHeader: false,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/login',
    name: 'Login',
    title: 'Login',
    Component: Login,
    enableSidebar: false,
    enableHomeHeader: false,
    enableHomeFooter: false,
    needLogin: false,
    noIndex: true,
  },
  {
    path: '/register',
    name: 'Register',
    title: 'Register',
    Component: Register,
    enableSidebar: false,
    enableHomeHeader: false,
    enableHomeFooter: false,
    needLogin: false,
    noIndex: true,
  },
  {
    path: '/confirm',
    name: 'Confirm',
    title: 'Email confirm',
    Component: EmailConfirm,
    enableSidebar: false,
    enableHomeHeader: false,
    enableHomeFooter: false,
    needLogin: false,
    noIndex: true,
  },
  {
    path: '/explore',
    name: 'Explore',
    title: 'Explore',
    description: 'Browse virtual goods by aisle — gift cards, top-ups, subscriptions, and more.',
    Component: Explore,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/compare/payments',
    name: 'ComparePayments',
    title: 'Compare Payments',
    description:
      'Side-by-side comparison of Featured crypto payment stacks — custody, pricing, assets, and fit.',
    Component: PaymentsCompare,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/compare/open-source',
    name: 'CompareOpenSource',
    title: 'Compare Open Source',
    description:
      'Side-by-side Featured guides for open-source tools — license, pricing, self-host, and fit.',
    Component: OpenSourceCompare,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/live',
    name: 'Live',
    title: 'Live activity',
    description: 'Recent wallet-to-wallet checkouts and marketplace activity on Deshop.',
    Component: Live,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/notification',
    name: 'Notification',
    title: 'Notification',
    Component: Notification,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: true,
    noIndex: true,
  },
  {
    path: '/chat',
    name: 'Chat',
    title: 'Chat',
    Component: Chat,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: true,
    noIndex: true,
  },
  {
    path: '/profile/[id]',
    name: 'Profile',
    title: 'Profile',
    description: 'Seller profile, products, and marketplace stats on Deshop.',
    Component: ProfileDetails,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/collection/[user]/[slug]',
    name: 'Collection',
    title: 'Collection',
    description: 'Curated product collection from a DeShop seller store.',
    Component: CollectionPage,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/support',
    name: 'Support',
    title: 'Help Center',
    description: 'Get help with orders, payments, wallets, and selling on Deshop.',
    Component: Support,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/ops',
    name: 'Ops',
    title: 'Ops console',
    description: 'Official and support console for tickets, reports, and moderation.',
    Component: Ops,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: true,
    noIndex: true,
  },
  {
    path: '/create',
    name: 'Create',
    title: 'Create',
    Component: Create,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: true,
    noIndex: true,
  },
  {
    path: '/products/[id]',
    name: 'Product',
    title: 'Product',
    Component: ProductDetails,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/cart',
    name: 'Cart',
    title: 'Cart',
    Component: Cart,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    // Local cart is guest-friendly; require login at /checkout instead.
    needLogin: false,
    noIndex: true,
  },
  {
    path: '/checkout',
    name: 'Checkout',
    title: 'Checkout',
    Component: Checkout,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: true,
    noIndex: true,
  },
  {
    path: '/checkout/[id]',
    name: 'CheckoutDetails',
    title: 'Checkout',
    Component: CheckoutDetails,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: true,
    noIndex: true,
  },
  {
    path: '/payment/[id]',
    name: 'PaymentDetails',
    title: 'PaymentDetails',
    Component: PaymentDetails,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    // Public payment link: guests can view/pay; coin switch stays buyer/seller-only in UI.
    needLogin: false,
    noIndex: true,
  },
  {
    path: '/collect',
    name: 'Collect',
    title: 'Collect',
    Component: Collect,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: true,
    noIndex: true,
  },
  {
    path: '/following',
    name: 'Following',
    title: 'Following',
    description: 'Listings from sellers you follow — updated when they publish.',
    Component: Following,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: true,
    noIndex: true,
  },
  {
    path: '/history',
    name: 'History',
    title: 'Browsing history',
    Component: History,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: true,
    noIndex: true,
  },
  {
    path: '/order/[id]',
    name: 'OrderDetails',
    title: 'OrderDetails',
    Component: OrderDetails,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
    noIndex: true,
  },
  {
    path: '/manage',
    name: 'Manage',
    title: 'Manage',
    Component: Manage,
    enableSidebar: true,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: true,
    noIndex: true,
  },
  {
    path: '/manage/[id]',
    name: 'ManageDetails',
    title: 'Manage',
    Component: ManageDetails,
    enableSidebar: true,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: true,
    noIndex: true,
  },
  {
    path: '/docs/fees',
    name: 'Fees',
    title: 'Fees',
    description: 'Deshop marketplace fees and pricing details.',
    Component: DocsFees,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/docs/referral',
    name: 'Referral',
    title: 'Referral',
    description: 'Campaign share links and attribution — no affiliate payouts on Deshop.',
    Component: DocsReferral,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/docs/privacy-policy',
    name: 'Privacy policy',
    title: 'Privacy policy',
    description: 'How Deshop collects, uses, and protects your data.',
    Component: DocsPrivacyPolicy,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/docs/terms-and-conditions',
    name: 'Terms and conditions',
    title: 'Terms and conditions',
    description: 'Terms of use for buying and selling on Deshop.',
    Component: DocsTermsAndConditions,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/report/products/[id]',
    name: 'ReportProductDetails',
    title: 'ReportProductDetails',
    Component: ReportProductDetails,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: true,
    noIndex: true,
  },
  {
    path: '/blockchain',
    name: 'Blockchain',
    title: 'Blockchain',
    description: 'Track recent on-chain orders and network sync status across supported chains.',
    Component: Blockchain,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/search',
    name: 'Search',
    title: 'Search',
    description: 'Search listings and sellers on the Deshop marketplace.',
    Component: Search,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
  {
    path: '/story/[id]',
    name: 'Story',
    title: 'Story',
    Component: StoryDetails,
    enableSidebar: false,
    enableHomeHeader: true,
    enableHomeFooter: true,
    needLogin: false,
  },
]
