import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard')({
  beforeLoad: () => {
    throw redirect({ to: '/dashboards' })
  },
  component: DashboardAliasPage,
})

function DashboardAliasPage() {
  return null
}
