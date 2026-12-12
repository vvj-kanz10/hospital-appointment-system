import { useEffect, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { formatDate, formatTime } from '../format'

export default function HospitalPage({ user }) {
  const { id } = useParams()
  const [search] = useSearchParams()
  const location = useLocation()
  const departmentId = search.get('departmentId')

  const [doctors, setDoctors] = useState([])
  const [doctor, setDoctor] = useState(null)
  const [slots, setSlots] = useState([])
  const [day, setDay] = useState('')
  const [slot, setSlot] = useState(null)
  const [problem, setProblem] = useState(location.state?.problem || '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get(`/hospitals/${id}/doctors`, { params: { departmentId } })
      .then((res) => setDoctors(res.data))
      .catch((err) => setError(errorMessage(err)))
  }, [id, departmentId])

  const loadSlots = (doctorId) =>
    api.get(`/doctors/${doctorId}/slots`)
      .then((res) => setSlots(res.data))
      .catch((err) => setError(errorMessage(err)))

  const pickDoctor = (d) => {
    setDoctor(d)
    setSlot(null)
    setSlots([])
    setDay('')
    setMessage('')
    setError('')
    loadSlots(d.id)
  }

  const book = async () => {
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post('/appointments', { slotId: slot.id, problemText: problem })
      setMessage(`Booked with ${data.doctor} on ${formatDate(data.date)} at ${formatTime(data.startTime)}.`)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSlot(null)
      await loadSlots(doctor.id)
      setBusy(false)
    }
  }

  const dates = [...new Set(slots.map((s) => s.date))]
  const activeDay = dates.includes(day) ? day : dates[0]

  return (
    <div className="space-y-4">
      <Link to="/" className="text-sm text-teal-700">← Back to hospitals</Link>
      <h1 className="text-2xl font-semibold">{location.state?.hospital || 'Doctors'}</h1>

      <div className="grid gap-3 sm:grid-cols-2">
        {doctors.map((d) => (
          <button
            key={d.id}
            onClick={() => pickDoctor(d)}
            className={`rounded-xl bg-white p-4 text-left shadow ${doctor?.id === d.id ? 'ring-2 ring-teal-600' : ''}`}
          >
            <h3 className="font-semibold">{d.name}</h3>
            <p className="text-sm text-slate-600">{d.department} · {d.experience} years</p>
          </button>
        ))}
      </div>

      {message && <p className="rounded-lg bg-green-100 p-3 text-green-800">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {doctor && dates.length > 0 && (
        <div className="space-y-3 rounded-xl bg-white p-4 shadow">
          <h4 className="font-medium">Available times for {doctor.name}</h4>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {dates.map((date) => (
              <button
                key={date}
                onClick={() => { setDay(date); setSlot(null) }}
                className={`shrink-0 rounded-full px-3 py-1 text-sm ${activeDay === date ? 'bg-teal-600 text-white' : 'bg-slate-100'}`}
              >
                {formatDate(date)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {slots.filter((s) => s.date === activeDay).map((s) => (
              <button
                key={s.id}
                onClick={() => { setSlot(s); setMessage('') }}
                className={`rounded-lg border px-3 py-2 text-sm ${slot?.id === s.id ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-300'}`}
              >
                {formatTime(s.startTime)}
              </button>
            ))}
          </div>
        </div>
      )}

      {slot && (
        <div className="sticky bottom-3 space-y-3 rounded-xl bg-white p-4 shadow-lg ring-1 ring-slate-200">
          <p className="font-medium">
            {doctor.name} · {formatDate(slot.date)} at {formatTime(slot.startTime)}
          </p>
          {user ? (
            <>
              <textarea
                className="w-full rounded-lg border border-slate-300 p-2"
                placeholder="Describe your problem (optional)"
                maxLength={1000}
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
              />
              <button disabled={busy} onClick={book} className="rounded-lg bg-teal-600 px-4 py-2 text-white disabled:opacity-60">
                {busy ? 'Booking...' : 'Confirm booking'}
              </button>
            </>
          ) : (
            <Link className="text-teal-700 underline" to="/login" state={{ from: location.pathname + location.search, back: location.state }}>
              Log in to book
            </Link>
          )}
        </div>
      )}
    </div>
  )
}