import { X } from 'lucide-react'
import { cn } from '#/lib/utils'

export type AppToastTone = 'success' | 'danger'

export type AppToastItem = {
  title: string
  message: string
  tone: AppToastTone
}

export function AppToast({
  toast,
  onClose,
}: {
  toast: AppToastItem | null
  onClose: () => void
}) {
  if (!toast) {
    return null
  }

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-70 w-full max-w-sm sm:right-6 sm:top-6">
      <div
        className={cn(
          'pointer-events-auto rounded-xl border px-4 py-3 text-sm shadow-card backdrop-blur',
          toast.tone === 'success'
            ? 'border-success/30 bg-success/10 text-success-foreground'
            : 'border-danger/30 bg-danger/10 text-danger-foreground',
        )}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold">{toast.title}</p>
            <p className="mt-1">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notification"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-current/70 transition-colors hover:bg-black/5 hover:text-current focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}