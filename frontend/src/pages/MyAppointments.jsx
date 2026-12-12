import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import api, { errorMessage } from '../api'

export default function MyAppointments({ user }) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    api.get('/appointments')
      .then((res) => setItems(res.data))
      .catch((err) => setError(errorMessage(err)))
  }, [user])

  if (!user) return <Navigate to="/login" state={{ from: '/appointments' }} replace />

  const cancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return
    setError('')
    try {
      const { data } = await api.put(`/appointments/${id}/cancel`)
      setItems((list) => list.map((a) => (a.id === id ? data : a)))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">My appointments</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!items && !error && <p className="text-slate-500">Loading...</p>}
      {items?.length === 0 && <p className="text-slate-500">No appointments yet.</p>}

      {items?.map((a) => (
        <div key={a.id} className="rounded-xl bg-white p-4 shadow">
          <div className="flex justify-between gap-3">
            <div>
              <h3 className="font-semibold">{a.doctor}</h3>
              <p className="text-sm text-slate-600">{a.department} · {a.hospital}</p>
              <p className="text-sm">{new Date(a.date).toDateString()} at {a.startTime.slice(0, 5)}</p>
              {a.problemText && <p className="mt-1 text-sm text-slate-500">{a.problemText}</p>}
            </div>
            <span className={`h-fit rounded-full px-3 py-1 text-xs ${a.status === 'BOOKED' ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-600'}`}>
              {a.status}
            </span>
          </div>
          {a.status === 'BOOKED' && new Date(`${a.date}T${a.startTime}`) > new Date() && (
            <button onClick={() => cancel(a.id)} className="mt-2 text-sm text-red-600">Cancel</button>
          )}
        </div>
      ))}
    </div>
  )
}