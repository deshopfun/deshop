import Link from 'next/link'
import { useRouter } from 'next/router'
import {
  ArrowLeft,
  Compass,
  CreditCard,
  Lock,
  LogIn,
  MessageCircle,
  PackagePlus,
  Bell,
  Heart,
  Store,
  Flag,
  ShoppingBag,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { loginUrlWithRedirect, sanitizeRedirectPath } from '@/utils/authRoute'

type GateCopy = {
  title: string
  description: string
  icon: LucideIcon
}

function gateCopyForPath(pathname: string): GateCopy {
  const path = pathname.split('?')[0] || '/'

  if (/^\/payment\//.test(path)) {
    return {
      title: 'Sign in to continue payment',
      description:
        'This payment link is still here. Sign in with the account that started the order to choose a network and complete checkout.',
      icon: CreditCard,
    }
  }
  if (/^\/checkout(\/|$)/.test(path)) {
    return {
      title: 'Sign in to checkout',
      description:
        'Your cart items stay on this device. Sign in to place the order and open a secure crypto payment session.',
      icon: ShoppingBag,
    }
  }
  if (path === '/chat' || path.startsWith('/chat/')) {
    return {
      title: 'Sign in to open messages',
      description:
        'Chat is private to your account. Sign in to talk with people you follow and keep order conversations in one place.',
      icon: MessageCircle,
    }
  }
  if (path === '/create' || path.startsWith('/create/')) {
    return {
      title: 'Sign in to create a listing',
      description:
        'Publishing products requires an account so buyers can find your shop, pay you, and message you about orders.',
      icon: PackagePlus,
    }
  }
  if (path === '/collect' || path.startsWith('/collect/')) {
    return {
      title: 'Sign in to view collections',
      description:
        'Saved products and profiles are tied to your account. Sign in to see everything you have collected.',
      icon: Heart,
    }
  }
  if (path === '/notification' || path.startsWith('/notification/')) {
    return {
      title: 'Sign in to view notifications',
      description:
        'Order updates, follows, and payment alerts are private. Sign in to catch up on what you missed.',
      icon: Bell,
    }
  }
  if (path === '/manage' || path.startsWith('/manage/')) {
    return {
      title: 'Sign in to manage your shop',
      description:
        'Products, orders, wallets, and settings live in your seller dashboard. Sign in to continue managing them.',
      icon: Store,
    }
  }
  if (/^\/report\//.test(path)) {
    return {
      title: 'Sign in to submit a report',
      description:
        'Reports need a signed-in account so we can follow up if more detail is required.',
      icon: Flag,
    }
  }

  return {
    title: 'Sign in to continue',
    description:
      'This page is only available when you are signed in. After signing in you will return here automatically.',
    icon: Lock,
  }
}

type Props = {
  /** Prefer router.asPath so deep links keep query/hash after login. */
  redirectPath?: string
}

export default function AuthRequiredGate({ redirectPath }: Props) {
  const router = useRouter()
  const returnTo = sanitizeRedirectPath(redirectPath || router.asPath || '/')
  const { title, description, icon: Icon } = gateCopyForPath(returnTo)
  const loginHref = loginUrlWithRedirect(returnTo)
  const registerHref = `/register?redirect=${encodeURIComponent(returnTo)}`

  const canGoBack = typeof window !== 'undefined' && window.history.length > 1

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center px-2 py-10 sm:py-16">
      <div className="relative w-full overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-sky-500/10" />

        <div className="relative flex flex-col items-center text-center">
          <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-600">
            <Icon className="h-7 w-7" />
          </span>

          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-sky-600">
            Sign in required
          </p>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            {title}
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>

          <div className="mt-7 flex w-full max-w-sm flex-col gap-2.5">
            <Button asChild size="lg" className="h-11 rounded-xl bg-sky-500 hover:bg-sky-600">
              <Link href={loginHref}>
                <LogIn className="mr-2 h-4 w-4" />
                Sign in
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-11 rounded-xl">
              <Link href={registerHref}>Create an account</Link>
            </Button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {canGoBack ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-xl text-muted-foreground"
                onClick={() => router.back()}
              >
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Go back
              </Button>
            ) : null}
            <Button asChild variant="ghost" size="sm" className="rounded-xl text-muted-foreground">
              <Link href="/explore">
                <Compass className="mr-1.5 h-4 w-4" />
                Keep exploring
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
