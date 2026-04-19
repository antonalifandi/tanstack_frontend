import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { ChevronDown, Database, LayoutDashboard, Users } from 'lucide-react'
import { useState } from 'react'
import { Button } from '#/components/selia/button'
import { Separator } from '#/components/selia/separator'
import { useAuthSession } from '#/features/auth/session/auth-session-provider'
import { getAppCopy } from '#/lib/app-copy'
import { useAppLanguage } from '#/lib/language'

export default function DashboardSidebar() {
  const navigate = useNavigate()
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const { clearSession } = useAuthSession()
  const { language, setLanguage } = useAppLanguage()
  const [isMasterOpen, setIsMasterOpen] = useState(() =>
    pathname.startsWith('/dashboards/master-data'),
  )
  const baseLinkClass =
    'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-dimmed no-underline hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors'
  const activeLinkClass =
    'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground bg-foreground/8 ring-1 ring-border/70 no-underline shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors'
  const copy = getAppCopy(language).sidebar

  return (
    <aside className="border-b border-sidebar-border/80 bg-sidebar/95 text-sidebar-foreground lg:fixed lg:inset-y-0 lg:left-0 lg:w-72 lg:border-b-0 lg:border-r lg:shadow-[12px_0_40px_rgba(15,23,42,0.06)] lg:backdrop-blur-sm">
      <div className="flex h-full flex-col px-4 py-4 sm:px-5 lg:px-6 lg:py-6">
        <div className="mb-6 border-b border-sidebar-border/80 pb-5">
          <p className="island-kicker mb-1">{copy.navigationMenu}</p>
        </div>

        <nav className="space-y-5">
          <div className="space-y-1.5">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              {copy.navigation}
            </p>
            <Link
              to="/dashboards"
              reloadDocument
              className={baseLinkClass}
              activeProps={{
                className: activeLinkClass,
              }}
              activeOptions={{ exact: true }}
            >
              <LayoutDashboard className="size-4" />
              {copy.dashboard}
            </Link>
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setIsMasterOpen((current) => !current)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground"
            >
              <span className="inline-flex items-center gap-2">
                <Database className="size-3.5" />
                {copy.masterData}
              </span>
              <ChevronDown
                className={`size-4 transition-transform ${isMasterOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {isMasterOpen ? (
              <div className="ml-4 space-y-1 border-l border-sidebar-border/80 pl-3">
                <Link
                  to="/dashboards/master-data/users"
                  reloadDocument
                  className={baseLinkClass}
                  activeProps={{
                    className: activeLinkClass,
                  }}
                  activeOptions={{ exact: true }}
                >
                  <Users className="size-4" />
                  {copy.users}
                </Link>
              </div>
            ) : null}
          </div>
        </nav>

        <div className="mt-6 lg:mt-auto">
          <Separator className="mb-4 bg-sidebar-border/80" />

          <div className="mb-4 rounded-xl border border-sidebar-border/80 bg-background/50 p-2">
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {copy.language}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLanguage('id')}
                className={
                  language === 'id'
                    ? 'rounded-lg bg-foreground/10 px-2 py-1.5 text-xs font-semibold text-foreground ring-1 ring-border/80'
                    : 'rounded-lg px-2 py-1.5 text-xs font-medium text-dimmed hover:bg-accent hover:text-foreground'
                }
              >
                {copy.indonesian}
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={
                  language === 'en'
                    ? 'rounded-lg bg-foreground/10 px-2 py-1.5 text-xs font-semibold text-foreground ring-1 ring-border/80'
                    : 'rounded-lg px-2 py-1.5 text-xs font-medium text-dimmed hover:bg-accent hover:text-foreground'
                }
              >
                {copy.english}
              </button>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            block
            className="justify-center bg-background/70"
            onClick={() => {
              clearSession()
              void navigate({ to: '/' })
            }}
          >
            {copy.logout}
          </Button>
        </div>
      </div>
    </aside>
  )
}