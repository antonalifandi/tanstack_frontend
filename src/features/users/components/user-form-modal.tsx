import { X } from 'lucide-react'
import { Button } from '#/components/selia/button'
import { Card } from '#/components/selia/card'
import { Input } from '#/components/selia/input'
import { Label } from '#/components/selia/label'

export type UserFormState = {
  name: string
  email: string
  password: string
  role: string
}

type UserFormModalLabels = {
  addTitle: string
  editTitle: string
  closeModal: string
  name: string
  email: string
  password: string
  passwordPlaceholderAdd: string
  passwordPlaceholderEdit: string
  role: string
  saveAdd: string
  saveEdit: string
  saving: string
  cancel: string
}

export function UserFormModal({
  open,
  isSaving,
  editingUserId,
  form,
  setForm,
  onClose,
  onSubmit,
  labels,
}: {
  open: boolean
  isSaving: boolean
  editingUserId: string | number | null
  form: UserFormState
  setForm: React.Dispatch<React.SetStateAction<UserFormState>>
  onClose: () => void
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  labels: UserFormModalLabels
}) {
  if (!open) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-modal-title"
      onClick={onClose}
    >
      <Card
        className="w-full max-w-xl p-5 sm:p-6"
        onClick={(event) => {
          event.stopPropagation()
        }}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="user-modal-title" className="text-base font-semibold text-foreground sm:text-lg">
            {editingUserId !== null ? labels.editTitle : labels.addTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label={labels.closeModal}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-dimmed transition-colors hover:bg-accent hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <Label htmlFor="modal-user-name">{labels.name}</Label>
            <Input
              id="modal-user-name"
              value={form.name}
              onValueChange={(value) =>
                setForm((current) => ({
                  ...current,
                  name: value,
                }))
              }
              placeholder="Example User"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="modal-user-email">{labels.email}</Label>
            <Input
              id="modal-user-email"
              type="email"
              value={form.email}
              onValueChange={(value) =>
                setForm((current) => ({
                  ...current,
                  email: value,
                }))
              }
              placeholder="user@example.com"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="modal-user-password">{labels.password}</Label>
            <Input
              id="modal-user-password"
              type="password"
              value={form.password}
              onValueChange={(value) =>
                setForm((current) => ({
                  ...current,
                  password: value,
                }))
              }
              placeholder={editingUserId !== null ? labels.passwordPlaceholderEdit : labels.passwordPlaceholderAdd}
              autoComplete="new-password"
              required={editingUserId === null}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="modal-user-role">{labels.role}</Label>
            <select
              id="modal-user-role"
              value={form.role}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  role: event.target.value,
                }))
              }
              className="h-9.5 w-full rounded border border-input-border bg-input px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/40"
              required
            >
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSaving} progress={isSaving}>
              {isSaving ? labels.saving : editingUserId !== null ? labels.saveEdit : labels.saveAdd}
            </Button>
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
              {labels.cancel}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}