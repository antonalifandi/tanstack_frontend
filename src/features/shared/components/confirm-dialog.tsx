import { Button } from '#/components/selia/button'
import { Card } from '#/components/selia/card'

export function ConfirmDialog({
  open,
  title,
  headingLabel = 'Confirm Action',
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  isProcessing = false,
  tone = 'danger',
}: {
  open: boolean
  title: string
  headingLabel?: string
  description: React.ReactNode
  confirmLabel: string
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
  isProcessing?: boolean
  tone?: 'danger' | 'primary'
}) {
  if (!open) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-foreground/45 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onCancel}
    >
      <Card
        className="w-full max-w-md p-5 sm:p-6"
        onClick={(event) => {
          event.stopPropagation()
        }}
      >
        <div className="mb-4">
          <p className={tone === 'danger' ? 'island-kicker mb-2 text-danger' : 'island-kicker mb-2'}>
            {headingLabel}
          </p>
          <h2 id="confirm-dialog-title" className="text-lg font-semibold text-foreground">
            {title}
          </h2>
          <div className="mt-2 text-sm text-dimmed">{description}</div>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isProcessing}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            progress={isProcessing}
          >
            {confirmLabel}
          </Button>
        </div>
      </Card>
    </div>
  )
}