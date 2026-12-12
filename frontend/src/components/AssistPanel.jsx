import { useState } from 'react'
import api, { errorMessage } from '../api'
import HospitalList from './HospitalList'

export default function AssistPanel({ city, coords }) {
  const [problem, setProblem] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const { data } = await api.post('/assist', { problem, city: city || null, ...coords })
      setResult({ ...data, problem })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="space-y-3 rounded-xl bg-white p-4 shadow">
        <textarea
          className="w-full rounded-lg border border-slate-300 p-3"
          rows={3}
          maxLength={500}
          required
          placeholder="Tell us your problem in any language, e.g. enikku muttu vedana aanu"
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
        />
        <button disabled={busy} className="rounded-lg bg-teal-600 px-4 py-2 text-white disabled:opacity-60">
          {busy ? 'Finding...' : 'Find hospitals'}
        </button>
        <p className="text-xs text-slate-500">This suggests a department. It is not a medical diagnosis.</p>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {result && (
        <>
          {result.emergency && (
            <p className="rounded-lg bg-red-100 p-3 font-medium text-red-800">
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