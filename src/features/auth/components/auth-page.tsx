import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Button } from '#/components/selia/button'
import { Input } from '#/components/selia/input'
import { Label } from '#/components/selia/label'
import { loginRequest, registerRequest } from '#/features/auth/api/auth-api'
import { useAuthSession } from '#/features/auth/session/auth-session-provider'
import { getAppCopy } from '#/lib/app-copy'
import { useAppLanguage } from '#/lib/language'

export default function AuthPage() {
  const navigate = useNavigate()
  const { setSession, session, isHydrated } = useAuthSession()
  const { language } = useAppLanguage()
  const copy = getAppCopy(language).auth
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [loginValues, setLoginValues] = useState({ email: '', password: '' })
  const [registerValues, setRegisterValues] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (isHydrated && session) {
      void navigate({ to: '/dashboards' })
    }
  }, [isHydrated, navigate, session])

  async function handleLoginSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage(null)
    setFeedback(null)

    try {
      const nextSession = await loginRequest(loginValues)
      setSession(nextSession)
      setFeedback(copy.loginSuccess)
      void navigate({ to: '/dashboards' })
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : copy.loginFailed)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleRegisterSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage(null)
    setFeedback(null)

    try {
      await registerRequest(registerValues)
      const nextSession = await loginRequest({
        email: registerValues.email,
        password: registerValues.password,
      })
      setSession(nextSession)
      setFeedback(copy.registerSuccess)
      void navigate({ to: '/dashboards' })
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : copy.registerFailed)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-wrap flex min-h-svh items-center justify-center px-4 py-10">
      <section className="rise-in w-full max-w-sm">
        <h1 className="mb-6 text-center text-lg font-extrabold tracking-[0.18em] text-(--sea-ink) sm:text-xl">
          {copy.appTitle}
        </h1>
        <section className="ring ring-card-border rounded-xl shadow-card bg-card p-6">
          <p className="island-kicker mb-3">{copy.sectionTitle}</p>
          <div className="mb-5 flex gap-1.5 rounded-lg bg-secondary p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login')
                setErrorMessage(null)
                setFeedback(null)
              }}
              className={
                mode === 'login'
                  ? 'flex-1 rounded-md bg-card px-4 py-2 text-sm font-semibold text-foreground shadow ring ring-card-border'
                  : 'flex-1 rounded-md px-4 py-2 text-sm font-medium text-muted hover:text-foreground'
              }
            >
              {copy.loginTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register')
                setErrorMessage(null)
                setFeedback(null)
              }}
              className={
                mode === 'register'
                  ? 'flex-1 rounded-md bg-card px-4 py-2 text-sm font-semibold text-foreground shadow ring ring-card-border'
                  : 'flex-1 rounded-md px-4 py-2 text-sm font-medium text-muted hover:text-foreground'
              }
            >
              {copy.registerTab}
            </button>
          </div>

          {errorMessage ? (
            <div className="mb-4 rounded-lg border border-danger/30 bg-danger/8 px-4 py-3 text-sm text-danger-foreground">
              {errorMessage}
            </div>
          ) : null}

          {feedback ? (
            <div className="mb-4 rounded-lg border border-success/30 bg-success/8 px-4 py-3 text-sm text-success-foreground">
              {feedback}
            </div>
          ) : null}

          {mode === 'login' ? (
            <form className="space-y-4" onSubmit={handleLoginSubmit}>
              <div className="space-y-2">
                <Label htmlFor="login-email">{copy.fields.email}</Label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder={copy.fields.emailPlaceholder}
                  value={loginValues.email}
                  onChange={(event) =>
                    setLoginValues((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">{copy.fields.password}</Label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder={copy.fields.passwordPlaceholder}
                  value={loginValues.password}
                  onChange={(event) =>
                    setLoginValues((current) => ({
                      ...current,
                      password: event.target.value,
                    }))
                  }
                  required
                />
              </div>
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? copy.processing : copy.loginButton}
              </Button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleRegisterSubmit}>
              <div className="space-y-2">
                <Label htmlFor="register-name">{copy.fields.name}</Label>
                <Input
                  id="register-name"
                  autoComplete="name"
                  placeholder={copy.fields.namePlaceholder}
                  value={registerValues.name}
                  onChange={(event) =>
                    setRegisterValues((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-email">{copy.fields.email}</Label>
                <Input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder={copy.fields.emailPlaceholder}
                  value={registerValues.email}
                  onChange={(event) =>
                    setRegisterValues((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-password">{copy.fields.password}</Label>
                <Input
                  id="register-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder={copy.fields.passwordPlaceholder}
                  value={registerValues.password}
                  onChange={(event) =>
                    setRegisterValues((current) => ({
                      ...current,
                      password: event.target.value,
                    }))
                  }
                  required
                />
              </div>
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? copy.processing : copy.createAccountButton}
              </Button>
            </form>
          )}
        </section>
      </section>
    </main>
  )
}