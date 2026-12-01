import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { IsValidEmail } from '@/utils/verify'
import { SiteLogo } from '@/components/Logo/SiteLogo'
import { useLoginByCode, useRequestLoginCode } from '@/hooks/queries/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Mail, KeyRound, ArrowRight, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useShallow } from 'zustand/react/shallow'
import ThemeCycleButton from '@/components/Theme/ThemeCycleButton'
import { getErrorMessage } from '@/utils/http/toUserMessage'

const Login = () => {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [showCode, setShowCode] = useState(false)
  const requestCode = useRequestLoginCode()
  const loginByCode = useLoginByCode()
  const loading = requestCode.isPending || loginByCode.isPending

  const redirectTarget = (() => {
    const raw = router.query.redirect
    const value = typeof raw === 'string' ? raw : Array.isArray(raw) ? raw[0] : ''
    if (!value || !value.startsWith('/') || value.startsWith('//')) return '/'
    return value
  })()

  const { setIsLogin, isLogin, setAuth, setUuid } = useUserPresistStore(
    useShallow((state) => ({
      setIsLogin: state.setIsLogin,
      isLogin: state.isLogin,
      setAuth: state.setAuth,
      setUuid: state.setUuid,
    }))
  )

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const showError = (msg: string) => {
    setSnackSeverity('error')
    setSnackMessage(msg)
    setSnackOpen(true)
  }

  useEffect(() => {
    if (isLogin) void router.replace(redirectTarget)
  }, [isLogin, redirectTarget, router])

  const onLogin = async () => {
    if (!email || !IsValidEmail(email)) return showError('Please enter a valid email')

    try {
      if (showCode) {
        if (!code) return showError('Please enter the verification code')
        const data = await loginByCode.mutateAsync({ email, code })
        setAuth(data.auth)
        setUuid(data.uuid)
        setIsLogin(true)
        void router.replace(redirectTarget)
      } else {
        await requestCode.mutateAsync(email)
        setShowCode(true)
      }
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
      console.error(e)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') onLogin()
  }

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center px-4">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sky-50 via-transparent to-blue-50 dark:from-sky-500/10 dark:to-blue-500/5" />
      <div className="absolute top-4 right-4 z-10">
        <ThemeCycleButton className="h-10 w-10 shadow-sm" />
      </div>
      <div className="relative w-full max-w-md flex flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <SiteLogo />
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">Welcome to Deshop</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Decentralized open source product display and trading platform
            </p>
          </div>
        </div>

        <Card className="w-full shadow-lg border-0 rounded-2xl">
          <CardContent className="p-8 flex flex-col gap-6">
            <div>
              <h2 className="text-xl font-bold">Sign in</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                {showCode ? 'Enter the code sent to your email' : 'Enter your email to get started'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div
                className={cn(
                  'flex items-center justify-center h-7 w-7 rounded-full text-xs font-bold transition-colors',
                  'bg-sky-500 text-white'
                )}
              >
                1
              </div>
              <div
                className={cn(
                  'flex-1 h-0.5 transition-colors',
                  showCode ? 'bg-sky-500' : 'bg-gray-200'
                )}
              />
              <div
                className={cn(
                  'flex items-center justify-center h-7 w-7 rounded-full text-xs font-bold transition-colors',
                  showCode ? 'bg-sky-500 text-white' : 'bg-gray-100 text-gray-400'
                )}
              >
                2
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="you@example.com"
                  disabled={showCode}
                  className={cn('pl-9 h-11', showCode && 'opacity-60')}
                />
              </div>
            </div>

            {showCode && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="code">Verification Code</Label>
                  <button
                    className="text-xs text-sky-500 hover:text-sky-600 font-medium"
                    onClick={() => setShowCode(false)}
                  >
                    Change email
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="code"
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter 6-digit code"
                    className="pl-9 h-11 tracking-widest font-mono"
                    maxLength={6}
                    autoFocus
                  />
                </div>
                <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
                  A login code has been sent to <span className="font-semibold">{email}</span>
                </p>
              </div>
            )}

            <Button
              className="h-11 bg-sky-500 hover:bg-sky-600 text-white font-semibold gap-2"
              onClick={onLogin}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {showCode ? 'Sign in' : 'Get verification code'}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-100" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="flex-1 h-px bg-gray-100" />
            </div>

            <Button
              variant="outline"
              className="h-11 font-medium"
              onClick={() => {
                void router.push({
                  pathname: '/register',
                  query: redirectTarget !== '/' ? { redirect: redirectTarget } : undefined,
                })
              }}
            >
              Create your account
            </Button>
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground text-center">
          By signing in, you agree to our{' '}
          <Link href="/docs/terms-and-conditions" className="text-sky-500 hover:underline">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="/docs/privacy-policy" className="text-sky-500 hover:underline">
            Privacy Policy
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login
