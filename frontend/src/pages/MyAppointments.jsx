import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { formatDate, formatTime } from '../format'
import { downloadTicket } from '../ticket'

const tabs = ['Active', 'History', 'Cancelled']

const badges = {
  Active: 'bg-green-100 text-green-800',
  History: 'bg-slate-100 text-slate-600',
  Cancelled: 'bg-red-50 text-red-700',
}

const startsAt = (a) => new Date(`${a.date}T${a.startTime}`)

const groupOf = (a) => {
  if (a.status === 'CANCELLED') return 'Cancelled'
  return startsAt(a) > new Date() ? 'Active' : 'History'
}

export default function MyAppointments({ user }) {
  const [items, setItems] = useState(null)
  const [tab, setTab] = useState('Active')
  const [toCancel, setToCancel] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    api.get('/appointments')
      .then((res) => setItems(res.data))
      .catch((err) => setError(errorMessage(err)))
  }, [user])

  if (!user) return <Navigate to="/login" state={{ from: '/appointments' }} replace />

  const cancel = async () => {
    setBusy(true)
    setError('')
    try {
      const { data } = await api.put(`/appointments/${toCancel.id}/cancel`)
      setItems((list) => list.map((a) => (a.id === data.id ? data : a)))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
      setToCancel(null)
    }
  }

  const shown = (items || [])
    .filter((a) => groupOf(a) === tab)
    .sort((a, b) => (tab === 'Active' ? startsAt(a) - startsAt(b) : startsAt(b) - startsAt(a)))

  return (
    <div className="space-y-4">
      <Link to="/" className="inline-block text-sm font-medium text-teal-700">← Back to Home</Link>
      <h1 className="text-2xl font-bold text-slate-900">My Appointments</h1>

      <div className="flex gap-2 border-b-2 border-slate-200">
        {tabs.map((name) => (
          <button
            key={name}
            onClick={() => setTab(name)}
            className={`-mb-0.5 border-b-2 px-4 py-2 text-sm font-medium ${tab === name ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500'}`}
          >
            {name} ({(items || []).filter((a) => groupOf(a) === name).length})
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {!items && !error && <p className="text-slate-500">Loading...</p>}
      {items && shown.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
          No {tab.toLowerCase()} appointments.{' '}
          {tab === 'Active' && <Link to="/" className="font-medium text-teal-700">Find a doctor</Link>}
        </div>
      )}

      {shown.map((a) => (
        <div key={a.id} className="flex overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex w-24 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-slate-200 bg-teal-50 p-3 text-teal-700">
            <span className="text-3xl font-bold">{new Date(a.date).getDate()}</span>
            <span className="text-xs font-semibold uppercase">
              {new Date(a.date).toLocaleDateString('en-IN', { month: 'short' })}
            </span>
          </div>

          <div className="flex flex-1 flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="text-sm font-semibold text-teal-700">{formatDate(a.date)} · {formatTime(a.startTime)}</p>
              <h3 className="font-semibold text-slate-900">{a.doctor}</h3>
              {a.tokenNumber && <p className="text-sm font-bold text-slate-900">Token #{a.tokenNumber}</p>}
              <p className="text-sm text-slate-500">{a.department} · {a.hospital}</p>
              {a.problemText && <p className="mt-1 text-sm text-slate-600">"{a.problemText}"</p>}
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${badges[tab]}`}>
                {tab === 'History' ? 'Past' : tab}
              </span>
                            {tab === 'Active' && (
                <button
                  onClick={() => downloadTicket(a, user.name)}
                  className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700"
                >
                  Download ticket
                </button>
              )}
              {tab === 'Active' && (
                <button
                  onClick={() => setToCancel(a)}
                  className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-600 hover:text-white"
                >
                  Cancel appointment
                </button>
              )}
            </div>
          </div>
        </div>
      ))}

      {toCancel && (
        <div
          className="fixed inset-0 z-20 flex items-center justify-center bg-slate-900/50 p-4"
          onKeyDown={(e) => e.key === 'Escape' && !busy && setToCancel(null)}
        >
          <div role="dialog" aria-modal="true" className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Cancel this appointment?</h2>
            <p className="text-sm text-slate-600">
              {toCancel.doctor} on {formatDate(toCancel.date)} at {formatTime(toCancel.startTime)}. The slot will be released to others.
            </p>
            <div className="flex justify-end gap-2">
              <button autoFocus disabled={busy} onClick={() => setToCancel(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium">
                Keep it
              </button>
              <button disabled={busy} onClick={cancel} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                {busy ? 'Cancelling...' : 'Yes, cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}