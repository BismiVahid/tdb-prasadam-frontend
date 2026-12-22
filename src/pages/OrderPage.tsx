import { useId, useState } from 'react'
import { ErrorMessage, LoadingMessage } from '../components/Feedback'
import { ItemsList } from '../components/ItemsList'
import { inputClass, labelClass } from '../components/ui'
import { useTemples } from '../hooks/queries'

export function OrderPage() {
  const temples = useTemples()
  const [templeId, setTempleId] = useState('')
  const templeSelectId = useId()

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Order prasadam</h1>

      {temples.isPending && <LoadingMessage>Loading temples…</LoadingMessage>}
      {temples.isError && (
        <ErrorMessage
          message="We could not load the temples."
          onRetry={() => void temples.refetch()}
          retrying={temples.isFetching}
        />
      )}

      {temples.data && (
        <div className="mb-6 max-w-md">
          <label htmlFor={templeSelectId} className={labelClass}>
            Temple
          </label>
          <select
            id={templeSelectId}
            value={templeId}
            onChange={(e) => setTempleId(e.target.value)}
            className={inputClass}
          >
            <option value="">Select a temple</option>
            {temples.data.map((temple) => (
              <option key={temple.id} value={temple.id}>
                {temple.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {temples.data && !templeId && <p className="text-slate-700">Select a temple to see its prasadam.</p>}

      {templeId && (
        <section aria-labelledby="items-heading">
          <h2 id="items-heading" className="mb-3 text-xl font-bold text-slate-900">
            Prasadam items
          </h2>
          <ItemsList key={templeId} templeId={templeId} />
        </section>
      )}
    </div>
  )
}
