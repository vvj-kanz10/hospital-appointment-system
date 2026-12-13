import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../api'
import Dialog from '../components/Dialog'
import { formatDate, formatTime } from '../format'

const card = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'

const periods = [
  ['Morning', (s) => s.startTime < '12:00'],
  ['Afternoon & evening', (s) => s.startTime >= '12:00'],
]

export default function HospitalPage({ user }) {
  const { id } = useParams()
  const [search] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const departmentId = search.get('departmentId')

  const [doctors, setDoctors] = useState([])
  const [doctor, setDoctor] = useState(null)
  const [slots, setSlots] = useState([])
  const [day, setDay] = useState('')
  const [slot, setSlot] = useState(null)
  const [problem, setProblem] = useState(location.state?.problem || '')
  const [booked, setBooked] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/hospitals/${id}/doctors`, { params: { departmentId } })
        setDoctors(data)

        // Coming back from login: restore the doctor and time picked earlier
        const previous = data.find((d) => d.id === location.state?.doctorId)
        if (!previous) return
        setDoctor(previous)
        const res = await api.get(`/doctors/${previous.id}/slots`)
        setSlots(res.data)
        const picked = res.data.find((s) => s.id === location.state.slotId)
        if (picked) {
          setSlot(picked)
          setDay(picked.date)
        }
      } catch (err) {
        setError(errorMessage(err))
      }
    }
    load()
  }, [id, departmentId, location.state])

  const loadSlots = (doctorId) =>
    api.get(`/doctors/${doctorId}/slots`)
      .then((res) => setSlots(res.data))
      .catch((err) => setError(errorMessage(err)))

  const pickDoctor = (d) => {
    setDoctor(d)
    setSlot(null)
    setSlots([])
    setDay('')
    setBooked(null)
    setError('')
    loadSlots(d.id)
  }

  const book = async () => {
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post('/appointments', { slotId: slot.id, problemText: problem })
      setBooked(data)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setConfirming(false)
      setSlot(null)
      await loadSlots(doctor.id)
      setBusy(false)
    }
  }

  const dates = [...new Set(slots.map((s) => s.date))]
  const activeDay = dates.includes(day) ? day : dates[0]
  const daySlots = slots.filter((s) => s.date === activeDay)

  return (
    <div className="space-y-5">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-medium text-teal-700">
        <ArrowLeft className="size-4" /> Back to hospitals
      </Link>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{location.state?.hospital || 'Doctors'}</h1>
        <p className="text-sm text-slate-500">Choose a doctor, then a time.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {doctors.map((d) => (
          <button
            key={d.id}
            onClick={() => pickDoctor(d)}
            className={`flex items-center gap-4 rounded-2xl border-2 p-4 text-left transition ${doctor?.id === d.id ? 'border-teal-600 bg-teal-50' : 'border-slate-200 bg-white hover:border-teal-300'}`}
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-teal-600 text-lg font-semibold text-white">
              {d.name.replace('Dr. ', '')[0]}
            </span>
            <span>
              <span className="block font-semibold text-slate-900">{d.name}</span>
              <span className="block text-sm text-slate-500">{d.department} · {d.experience} years</span>
            </span>
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {confirming && slot && (
        <Dialog title="Confirm your appointment" confirmLabel="Book" cancelLabel="Go back" busy={busy} onConfirm={book} onClose={() => setConfirming(false)}>
          <strong>{doctor.name}</strong><br />
          {formatDate(slot.date)} at {formatTime(slot.startTime)}
        </Dialog>
      )}
      {booked && (
        <Dialog tone="success" title="Appointment booked" confirmLabel="View appointments" cancelLabel="Done"
          onConfirm={() => navigate('/appointments')} onClose={() => setBooked(null)}>
          {booked.doctor}<br />
          {formatDate(booked.date)} at {formatTime(booked.startTime)}
          {booked.tokenNumber && <p className="mt-2 text-base font-bold text-amber-700">Token {booked.tokenNumber}</p>}
        </Dialog>
      )}

      {doctor && dates.length > 0 && (
        <div className={`${card} space-y-4`}>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {dates.map((date) => (
              <button
                key={date}
                onClick={() => { setDay(date); setSlot(null) }}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${activeDay === date ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'}`}
              >
                {formatDate(date)}
              </button>
            ))}
          </div>

          {periods.map(([label, matches]) => {
            const list = daySlots.filter(matches)
            if (list.length === 0) return null
            return (
              <div key={label} className="border-t border-slate-100 pt-3">
                <h4 className="mb-2 text-sm font-medium text-slate-500">{label}</h4>
                <div className="flex flex-wrap gap-2">
                  {list.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => { setSlot(s); setBooked(null) }}
                      className={`rounded-xl border px-4 py-2 text-sm ${slot?.id === s.id ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      {formatTime(s.startTime)}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {slot && (
        <div className="sticky bottom-3 space-y-3 rounded-2xl border border-teal-200 bg-white p-4 shadow-xl">
          <p className="font-semibold text-slate-900">
            {doctor.name} · {formatDate(slot.date)} at {formatTime(slot.startTime)}
          </p>
          {user ? (
            <>
              <textarea
                className="w-full rounded-xl border border-slate-200 p-3"
                placeholder="Describe your problem (optional)"
                maxLength={1000}
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
              />
              <button disabled={busy} onClick={() => setConfirming(true)} className="w-full rounded-xl bg-teal-600 py-3 font-medium text-white hover:bg-teal-700 disabled:opacity-60">
                Book appointment
              </button>
            </>
          ) : (
            <Link
              className="block rounded-xl bg-teal-600 py-3 text-center font-medium text-white"
              to="/login"
              state={{
                from: location.pathname + location.search,
                back: { ...location.state, problem, doctorId: doctor.id, slotId: slot.id },
              }}
            >
              Log in to book
            </Link>
          )}
        </div>
      )}
    </div>
  )
}