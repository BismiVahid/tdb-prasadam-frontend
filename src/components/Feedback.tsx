import { secondaryButton } from './ui'

export function LoadingMessage({ children }: { children: string }) {
  return (
    <p role="status" className="py-6 text-center text-slate-700">
      {children}
    </p>
  )
}

interface ErrorMessageProps {
  message: string
  onRetry: () => void
  retrying?: boolean
}

export function ErrorMessage({ message, onRetry, retrying = false }: ErrorMessageProps) {
  return (
    <div role="alert" className="rounded-md border border-red-700 bg-red-50 p-4 text-red-900">
      <p className="mb-3 font-medium">{message}</p>
      <button type="button" onClick={onRetry} disabled={retrying} className={secondaryButton}>
        {retrying ? 'Trying again…' : 'Try again'}
      </button>
    </div>
  )
}

export function EmptyMessage({ children }: { children: string }) {
  return (
    <p role="status" className="rounded-md border border-dashed border-slate-500 p-6 text-center text-slate-700">
      {children}
    </p>
  )
}
