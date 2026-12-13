import { useState } from 'react'
import api, { errorMessage } from '../api'
import Dialog from './Dialog'
import useStored from '../useStored'
import HospitalList from './HospitalList'

const examples = ['Knee pain while walking', 'enikku muttu vedana aanu', 'mujhe do din se bukhar hai', 'Skin rash and itching']

export default function AssistPanel({ city, coords }) {
  const [problem, setProblem] = useStored('problem', '')
  const [result, setResult] = useStored('result', null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [urgent, setUrgent] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const { data } = await api.post('/assist', { problem, city: city || null, ...coords })
      setResult({ ...data, problem })
      setUrgent(data.emergency)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <textarea
          className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
          rows={3}
          maxLength={500}
          required
          placeholder="Tell us your problem in any language"
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          {examples.map((text) => (
            <button
              key={text}
              type="button"
              onClick={() => setProblem(text)}
              className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700 hover:bg-teal-100"
            >
              {text}
            </button>
          ))}
        </div>
        <button disabled={busy} className="rounded-xl bg-teal-600 px-5 py-2.5 font-medium text-white hover:bg-teal-700 disabled:opacity-60">
          {busy ? 'Finding...' : 'Find hospitals'}
        </button>
        <p className="text-xs text-slate-500">This suggests a department. It is not a medical diagnosis.</p>
      </form>

      {urgent && (
        <Dialog tone="danger" title="This may be an emergency" confirmLabel="Call 108" cancelLabel="Close"
          onConfirm={() => { window.location.href = 'tel:108' }} onClose={() => setUrgent(false)}>
          Call 108 or go to the nearest emergency room now. Don't wait for an appointment.
        </Dialog>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {result && (
        <>
          {result.emergency && (
            <p className="rounded-xl bg-red-100 p-3 font-medium text-red-800">
              This may be an emergency. Call 108 or go to the nearest emergency room now.
              Don't wait for an appointment.
            </p>
          )}
          <p>
            {result.fallback
              ? "We couldn't match this automatically, so here is General Medicine."
              : <>Suggested department: <strong>{result.department}</strong></>}
          </p>
          <HospitalList hospitals={result.hospitals} departmentId={result.departmentId} problem={result.problem} />
        </>
      )}
    </div>
  )
}