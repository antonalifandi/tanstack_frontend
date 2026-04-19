import { createFileRoute } from '@tanstack/react-router'
import AuthPage from '#/features/auth/components/auth-page'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return <AuthPage />
}
