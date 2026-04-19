import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { useEffect } from 'react'
import { Button } from '#/components/selia/button'
import { Card } from '#/components/selia/card'
import { useAuthSession } from '#/features/auth/session/auth-session-provider'
import { hasAuthTokenCookie } from '#/features/auth/session/auth-route-guard'
import DashboardShell from '#/features/dashboard/components/dashboard-shell'
import { getAppCopy } from '#/lib/app-copy'
import { useAppLanguage } from '#/lib/language'

export const Route = createFileRoute('/dashboards/')({
  beforeLoad: () => {
    if (!hasAuthTokenCookie()) {
      throw redirect({ to: '/' })
    }
  },
  component: DashboardPage,
})

function DashboardPage() {
  const { isHydrated, session } = useAuthSession()
  const navigate = Route.useNavigate()
  const { language } = useAppLanguage()
  const copy = getAppCopy(language).dashboard

  useEffect(() => {
    if (isHydrated && !session) {
      void navigate({ to: '/' })
    }
  }, [isHydrated, navigate, session])

  if (!isHydrated || !session) {
    return null
  }

  return (
    <DashboardShell
      kicker={copy.kicker}
      title={copy.title}
      description={copy.description}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <Card className="border border-border/70 bg-background/75 p-6 shadow-sm">
          <p className="island-kicker mb-2">{copy.quickAccess}</p>
          <h2 className="mb-2 text-lg font-semibold text-foreground">{copy.masterUsers}</h2>
          <p className="mb-4 text-sm text-dimmed">
            {copy.masterUsersDesc}
          </p>
          <Link to="/dashboards/master-data/users">
            <Button>{copy.openUsers}</Button>
          </Link>
        </Card>

        <Card className="border border-border/70 bg-background/75 p-6 shadow-sm">
          <p className="island-kicker mb-2">{copy.roadmap}</p>
          <h2 className="mb-2 text-lg font-semibold text-foreground">{copy.placeholder}</h2>
          <p className="m-0 text-sm text-dimmed">
            {copy.placeholderDesc}
          </p>
        </Card>
      </div>
    </DashboardShell>
  )
}
