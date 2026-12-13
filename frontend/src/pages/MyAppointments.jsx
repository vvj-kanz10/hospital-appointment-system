import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { formatDate, formatTime } from '../format'
import { downloadTicket } from '../ticket'
import { Clock, Download, Ticket, X } from 'lucide-react'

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
        <div key={a.id} className="flex overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex w-16 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-slate-200 bg-teal-50 p-2 text-teal-700">
            <span className="text-[11px] font-semibold uppercase">
              {new Date(a.date).toLocaleDateString('en-IN', { weekday: 'short' })}
            </span>
            <span className="text-xl font-bold">{new Date(a.date).getDate()}</span>
            <span className="text-[11px] font-semibold uppercase">
              {new Date(a.date).toLocaleDateString('en-IN', { month: 'short' })}
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-slate-900">{a.doctor}</h3>
                <span className={`rounded-full px-2 py-px text-[11px] font-medium ${badges[tab]}`}>
                  {tab === 'History' ? 'Past' : a.cancelledByHospital ? 'Cancelled by hospital' : tab}
                </span>
              </div>
              <p className="text-xs text-slate-500">{a.department} · {a.hospital}</p>
              <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                <span className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                  <Clock className="size-3" /> {formatTime(a.startTime)}
                </span>
                {a.tokenNumber && (
                  <span className="flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-amber-700">
                    <Ticket className="size-3" /> Token {a.tokenNumber}
                  </span>
                )}
              </div>
              {a.problemText && <p className="text-xs text-slate-600">"{a.problemText}"</p>}
            </div>

            {tab === 'Active' && (
              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  onClick={() => downloadTicket(a, user.name)}
                  className="flex items-center gap-1 rounded-md bg-teal-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-700"
                >
                  <Download className="size-3" /> Ticket
                </button>
                <button
                  onClick={() => setToCancel(a)}
                  className="flex items-center gap-1 rounded-md border border-red-300 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-600 hover:text-white"
                >
                  <X className="size-3" /> Cancel
                </button>
              </div>
            )}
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