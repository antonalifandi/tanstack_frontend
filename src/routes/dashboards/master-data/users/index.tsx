import { createFileRoute, redirect } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { AppToast, type AppToastItem } from '#/features/shared/components/app-toast'
import { ConfirmDialog } from '#/features/shared/components/confirm-dialog'
import { UserFormModal, type UserFormState } from '#/features/users/components/user-form-modal'
import { Button } from '#/components/selia/button'
import { Card } from '#/components/selia/card'
import { useAuthSession } from '#/features/auth/session/auth-session-provider'
import { hasAuthTokenCookie } from '#/features/auth/session/auth-route-guard'
import DashboardShell from '#/features/dashboard/components/dashboard-shell'
import { getAppCopy } from '#/lib/app-copy'
import { useAppLanguage } from '#/lib/language'
import {
  createUser,
  deleteUser,
  listUsers,
  updateUser,
  type UserRecord,
} from '#/features/users/api/users-api'

export const Route = createFileRoute('/dashboards/master-data/users/')({
  beforeLoad: () => {
    if (!hasAuthTokenCookie()) {
      throw redirect({ to: '/' })
    }
  },
  component: MasterDataUsersPage,
})

const EMPTY_FORM: UserFormState = {
  name: '',
  email: '',
  password: '',
  role: 'USER',
}

const PAGE_SIZE = 10

function MasterDataUsersPage() {
  const { isHydrated, session } = useAuthSession()
  const navigate = Route.useNavigate()
  const { language } = useAppLanguage()
  const copy = getAppCopy(language).users
  const isAdmin = hasAdminRole(session?.user.role)
  const [users, setUsers] = useState<UserRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<AppToastItem | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUserId, setEditingUserId] = useState<string | number | null>(null)
  const [deleteCandidate, setDeleteCandidate] = useState<UserRecord | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [form, setForm] = useState<UserFormState>(EMPTY_FORM)

  const totalPages = Math.max(1, Math.ceil(users.length / PAGE_SIZE))
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE
    return users.slice(startIndex, startIndex + PAGE_SIZE)
  }, [currentPage, users])
  const listStartIndex = (currentPage - 1) * PAGE_SIZE

  useEffect(() => {
    if (isHydrated && session) {
      void loadUsers()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrated, session])

  useEffect(() => {
    if (isHydrated && !session) {
      void navigate({ to: '/' })
    }
  }, [isHydrated, navigate, session])

  useEffect(() => {
    if (!toast) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setToast(null)
    }, 3200)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [toast])

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  async function loadUsers() {
    try {
      setIsLoading(true)
      setError(null)
      const items = await listUsers(session?.token)
      setUsers(items)
      setCurrentPage(1)
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : copy.loadFailed
      setError(message)
      setToast({
        title: copy.toastFailed,
        message,
        tone: 'danger',
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!isAdmin) {
      return
    }

    try {
      setIsSaving(true)
      setError(null)
      setToast(null)
      const normalizedPassword = form.password.trim()

      const payload = {
        name: form.name,
        email: form.email,
        role: normalizeRoleForApi(form.role),
        ...(normalizedPassword.length > 0 ? { password: normalizedPassword } : {}),
      }

      if (editingUserId !== null) {
        await updateUser(editingUserId, payload, session?.token)
      } else {
        await createUser(payload, session?.token)
      }

      const message = editingUserId !== null ? copy.updateSuccess : copy.addSuccess

      setForm(EMPTY_FORM)
      setEditingUserId(null)
      setIsModalOpen(false)
      await loadUsers()
      setToast({
        title: copy.toastSuccess,
        message,
        tone: 'success',
      })
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : copy.saveFailed
      setError(message)
      setToast({
        title: copy.toastFailed,
        message,
        tone: 'danger',
      })
    } finally {
      setIsSaving(false)
    }
  }

  function handleEdit(user: UserRecord) {
    if (!isAdmin) {
      return
    }

    setEditingUserId(user.id)
    setForm({
      name: typeof user.name === 'string' ? user.name : '',
      email: typeof user.email === 'string' ? user.email : '',
      password: '',
      role: normalizeRoleForApi(user.role),
    })
    setIsModalOpen(true)
  }

  function handleAddUser() {
    if (!isAdmin) {
      return
    }

    setEditingUserId(null)
    setForm(EMPTY_FORM)
    setError(null)
    setIsModalOpen(true)
  }

  function closeModal() {
    if (isSaving) {
      return
    }
    setIsModalOpen(false)
    setEditingUserId(null)
    setForm(EMPTY_FORM)
  }

  function handleRequestDelete(user: UserRecord) {
    if (!isAdmin) {
      return
    }

    setDeleteCandidate(user)
  }

  function closeDeleteDialog() {
    if (isDeleting) {
      return
    }

    setDeleteCandidate(null)
  }

  async function handleDelete() {
    if (!isAdmin || !deleteCandidate) {
      return
    }

    try {
      setIsDeleting(true)
      setError(null)
      setToast(null)
      await deleteUser(deleteCandidate.id, session?.token)
      await loadUsers()
      setDeleteCandidate(null)
      setToast({
        title: copy.toastSuccess,
        message: copy.deleteSuccess,
        tone: 'success',
      })
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : copy.deleteFailed
      setError(message)
      setToast({
        title: copy.toastFailed,
        message,
        tone: 'danger',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  if (!isHydrated || !session) {
    return null
  }

  return (
    <>
      <DashboardShell
        kicker={copy.kicker}
        title={copy.title}
        description={copy.description}
        headerActions={
          isAdmin ? (
            <Button
              type="button"
              onClick={handleAddUser}
              aria-label={copy.addAria}
              title={copy.addAria}
            >
              <Plus className="size-4" />
              {copy.add}
            </Button>
          ) : null
        }
      >
        {error ? (
          <div className="mb-5 rounded-xl border border-danger/30 bg-danger/8 px-4 py-3 text-sm text-danger-foreground">
            {error}
          </div>
        ) : null}

        <Card className="overflow-hidden border border-border/70 bg-background/75 shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-secondary/35 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">{copy.listTitle}</h2>
              <p className="mt-1 text-xs text-dimmed">{copy.listDesc}</p>
            </div>
          </div>

          {isLoading ? (
            <div className="px-5 py-10 text-sm text-dimmed">{copy.loading}</div>
          ) : users.length === 0 ? (
            <div className="px-5 py-10 text-sm text-dimmed">{copy.empty}</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-130 border-collapse text-sm">
                  <thead className="bg-secondary/45">
                    <tr className="border-b border-border/70 text-left text-dimmed">
                      <th className="px-5 py-3 pr-4 font-semibold">{copy.no}</th>
                      <th className="py-3 pr-4 font-semibold">{copy.name}</th>
                      <th className="py-3 pr-4 font-semibold">{copy.email}</th>
                      <th className="py-3 pr-4 font-semibold">{copy.role}</th>
                      {isAdmin ? <th className="py-3 pr-5 font-semibold">{copy.action}</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedUsers.map((user, index) => (
                      <tr key={String(user.id)} className="border-b border-border/60 transition-colors hover:bg-secondary/20">
                        <td className="px-5 py-4 pr-4 text-dimmed">{listStartIndex + index + 1}</td>
                        <td className="py-4 pr-4 text-foreground">{user.name ?? '-'}</td>
                        <td className="py-4 pr-4 text-foreground">{user.email ?? '-'}</td>
                        <td className="py-4 pr-4 text-foreground">{formatRole(user.role)}</td>
                        {isAdmin ? (
                          <td className="py-4 pr-5">
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                size="icon"
                                variant="outline"
                                onClick={() => handleEdit(user)}
                                aria-label={`${copy.editUser} ${user.name ?? ''}`.trim()}
                                title={copy.editUser}
                              >
                                <Pencil className="size-4" />
                              </Button>
                              <Button
                                type="button"
                                size="icon"
                                variant="danger"
                                onClick={() => handleRequestDelete(user)}
                                aria-label={`${copy.deleteUser} ${user.name ?? ''}`.trim()}
                                title={copy.deleteUser}
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                          </td>
                        ) : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-3 border-t border-border/70 bg-secondary/20 px-5 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <p className="text-dimmed">
                  {copy.showing}
                  {' '}
                  <span className="font-medium text-foreground">{listStartIndex + 1}</span>
                  {' '}
                  -
                  {' '}
                  <span className="font-medium text-foreground">
                    {Math.min(listStartIndex + PAGE_SIZE, users.length)}
                  </span>
                  {' '}
                  {copy.of}
                  {' '}
                  <span className="font-medium text-foreground">{users.length}</span>
                  {' '}
                  {copy.data}
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                    disabled={currentPage === 1}
                  >
                    {copy.prev}
                  </Button>
                  <span className="min-w-24 text-center text-xs font-medium text-dimmed">
                    {copy.page} {currentPage} / {totalPages}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                    disabled={currentPage === totalPages}
                  >
                    {copy.next}
                  </Button>
                </div>
              </div>
            </>
          )}
        </Card>
      </DashboardShell>

      <UserFormModal
        open={isAdmin && isModalOpen}
        isSaving={isSaving}
        editingUserId={editingUserId}
        form={form}
        setForm={setForm}
        onClose={closeModal}
        onSubmit={handleSubmit}
        labels={copy.modal}
      />

      <ConfirmDialog
        open={isAdmin && !!deleteCandidate}
        title={copy.confirmDeleteTitle}
        headingLabel={copy.confirmHeading}
        description={
          <>
            {copy.confirmDeleteMessageStart}{' '}
            <span className="font-medium text-foreground">{deleteCandidate?.name ?? deleteCandidate?.email ?? '-'}</span>{' '}
            {copy.confirmDeleteMessageEnd}
          </>
        }
        confirmLabel={copy.confirmDeleteButton}
        cancelLabel={copy.cancel}
        onConfirm={() => {
          void handleDelete()
        }}
        onCancel={closeDeleteDialog}
        isProcessing={isDeleting}
        tone="danger"
      />

      <AppToast toast={toast} onClose={() => setToast(null)} />
    </>
  )
}

function hasAdminRole(role: string | null | undefined) {
  if (!role) {
    return false
  }

  const normalized = role.trim().toLowerCase()
  return normalized === 'admin' || normalized.includes('admin')
}

function formatRole(role: string | undefined) {
  if (!role || role.trim().length === 0) {
    return '-'
  }

  const normalized = role.trim().toUpperCase()

  if (normalized === 'ADMIN') {
    return 'ADMIN'
  }

  if (normalized === 'USER') {
    return 'USER'
  }

  return normalized
}

function normalizeRoleForApi(role: string | null | undefined) {
  if (!role || role.trim().length === 0) {
    return 'USER'
  }

  const normalized = role.trim().toUpperCase()

  if (normalized.includes('ADMIN')) {
    return 'ADMIN'
  }

  return 'USER'
}
