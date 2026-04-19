import DashboardSidebar from '#/features/dashboard/components/dashboard-sidebar'

export default function DashboardShell({
  kicker,
  title,
  description,
  children,
  headerActions,
}: {
  kicker: string
  title: string
  description: string
  children: React.ReactNode
  headerActions?: React.ReactNode
}) {
  return (
    <main className="min-h-screen">
      <DashboardSidebar />

      <section className="px-4 py-6 sm:px-6 lg:min-h-screen lg:pl-78 lg:pr-8 lg:pt-8">
        <div className="mx-auto max-w-7xl">
          <div className="overflow-hidden rounded-[1.75rem] border border-border/70 bg-background/80 shadow-[0_24px_60px_rgba(23,58,64,0.08)] backdrop-blur-sm">
            <div className="border-b border-border/70 bg-linear-to-r from-background via-background to-secondary/30 px-6 py-6 sm:px-8 sm:py-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="island-kicker mb-2">{kicker}</p>
                  <h1 className="display-title mb-2 text-2xl font-bold text-foreground sm:text-3xl">{title}</h1>
                  <p className="max-w-3xl text-sm text-dimmed">{description}</p>
                </div>

                {headerActions ? <div className="shrink-0">{headerActions}</div> : null}
              </div>
            </div>

            <div className="px-6 py-6 sm:px-8 sm:py-8">{children}</div>
          </div>
        </div>
      </section>
    </main>
  )
}