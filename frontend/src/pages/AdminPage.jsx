import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import api, { errorMessage } from '../api'
import Dialog from '../components/Dialog'
import { formatDate, formatTime } from '../format'

const box = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm'

// Today and the next 6 days, as YYYY-MM-DD in local time
const nextDays = () =>
  [...Array(7)].map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d.toLocaleDateString('en-CA')
  })

export default function AdminPage({ user }) {
  const isAdmin = user?.role === 'ADMIN'
  const [days] = useState(nextDays)
  const [hospitals, setHospitals] = useState([])
  const [doctors, setDoctors] = useState([])
  const [hospitalId, setHospitalId] = useState(user?.hospitalId ? String(user.hospitalId) : '')
  const [departments, setDepartments] = useState([])
  const [newDoctor, setNewDoctor] = useState({ name: '', experience: '', departmentId: '' })
  const [time, setTime] = useState('')
  const [notice, setNotice] = useState('')
  const [ask, setAsk] = useState(null) // the action waiting for a yes
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState(days[0])
  const [slots, setSlots] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const fail = (err) => setError(errorMessage(err))

  useEffect(() => {
    api.get('/hospitals').then((res) => setHospitals(res.data)).catch(fail)
    api.get('/departments').then((res) => setDepartments(res.data)).catch(fail)
  }, [])

  useEffect(() => {
    if (!hospitalId) return
    api.get(`/hospitals/${hospitalId}/doctors`).then((res) => setDoctors(res.data)).catch(fail)
  }, [hospitalId])

  const load = useCallback(() => {
    if (!isAdmin || !doctorId) return Promise.resolve()
    return api.get(`/admin/doctors/${doctorId}/slots`, { params: { date } })
      .then((res) => setSlots(res.data))
      .catch(fail)
  }, [isAdmin, doctorId, date])

  useEffect(() => { load() }, [load])

  if (!user) return <Navigate to="/login" state={{ from: '/admin' }} replace />
  if (!isAdmin) return <Navigate to="/" replace />

  const change = async (url, params, message) => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await api.put(url, null, { params })
      setNotice(message)
    } catch (err) {
      fail(err)
    }
    await load()
    setBusy(false)
    setAsk(null)
  }

  const post = async (url, body, message) => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await api.post(url, body)
      setNotice(message)
      return true
    } catch (err) {
      fail(err)
      return false
    } finally {
      setAsk(null)
      setBusy(false)
    }
  }

  const addDoctor = async () => {
    const body = { ...newDoctor, experience: Number(newDoctor.experience), hospitalId: Number(hospitalId) }
    if (!(await post('/admin/doctors', body, `${newDoctor.name} added with slots for the next 7 days.`))) return
    setNewDoctor({ name: '', experience: '', departmentId: '' })
    api.get(`/hospitals/${hospitalId}/doctors`).then((res) => setDoctors(res.data)).catch(fail)
  }

  const addSlot = async () => {
    const [h, m] = time.split(':').map(Number)
    const end = h * 60 + m + 30
    if (end >= 24 * 60) return setError('Slot must end before midnight')
    const endTime = `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`
    const body = { doctorId: Number(doctorId), date, startTime: time, endTime }
    if (!(await post('/admin/slots', body, 'Slot added.'))) return
    setTime('')
    load()
  }

  const open = slots.filter((s) => !s.past)
  const booked = open.filter((s) => s.patient).length

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Staff panel</h1>
      <p className="text-sm text-slate-500">Block times a doctor can't take. Booked patients will see the appointment as cancelled by the hospital.</p>

      <div className="grid gap-3 md:grid-cols-3">
        <select className={box} value={hospitalId} disabled={Boolean(user.hospitalId)} onChange={(e) => { setHospitalId(e.target.value); setDoctorId(''); setDoctors([]); setSlots([]) }}>
          <option value="">Choose hospital</option>
          {hospitals.map((h) => <option key={h.id} value={h.id}>{h.name}, {h.city}</option>)}
        </select>
        <select className={box} value={doctorId} onChange={(e) => { setDoctorId(e.target.value); setSlots([]) }}>
          <option value="">Choose doctor</option>
          {doctors.map((d) => <option key={d.id} value={d.id}>{d.name} · {d.department}</option>)}
        </select>
        <select className={box} value={date} onChange={(e) => { setDate(e.target.value); setSlots([]) }}>
          {days.map((d) => <option key={d} value={d}>{formatDate(d)}</option>)}
        </select>
      </div>

      {ask && (
        <Dialog tone={ask.tone} title={ask.title} confirmLabel={ask.confirmLabel} busy={busy} onConfirm={ask.run} onClose={() => setAsk(null)}>
          {ask.body}
        </Dialog>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {notice && <p className="text-sm text-green-700">{notice}</p>}

      {doctorId && (
        <>
          <div className="flex flex-wrap gap-2">
            <button
              disabled={busy || open.length === 0}
              onClick={() => setAsk({
                tone: 'danger', title: 'Doctor unavailable all day?', confirmLabel: 'Block day',
                body: `${formatDate(date)}: all remaining slots will be blocked and ${booked} booking(s) cancelled.`,
                run: () => change(`/admin/doctors/${doctorId}/day`, { date, blocked: true }, 'Day blocked.'),
              })}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
            >
              Doctor unavailable all day
            </button>
            <button
              disabled={busy || open.length === 0}
              onClick={() => setAsk({
                title: 'Reopen the whole day?', confirmLabel: 'Reopen',
                body: `Patients can book ${formatDate(date)} again. Cancelled bookings are not restored.`,
                run: () => change(`/admin/doctors/${doctorId}/day`, { date, blocked: false }, 'Day reopened.'),
              })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
            >
              Reopen day
            </button>
          </div>

          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
            {slots.length === 0 && <p className="p-4 text-sm text-slate-500">No slots for this day.</p>}
            {slots.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
                <span className="w-20 font-medium">{formatTime(s.startTime)}</span>
                <span className={`flex-1 ${s.blocked ? 'text-red-600' : s.patient ? 'text-amber-700' : 'text-green-700'}`}>
                  {s.blocked ? 'Blocked' : s.patient ? `Booked · ${s.patient}` : 'Free'}
                </span>
                {s.past ? (
                  <span className="text-xs text-slate-400">Past</span>
                ) : (
                  <button
                    disabled={busy}
                    onClick={() => (!s.blocked && s.patient
                      ? setAsk({
                          tone: 'danger', title: 'Cancel this booking?', confirmLabel: 'Block slot',
                          body: `${s.patient} is booked at ${formatTime(s.startTime)}. Blocking the slot cancels it.`,
                          run: () => change(`/admin/slots/${s.id}`, { blocked: true }, 'Slot blocked and booking cancelled.'),
                        })
                      : change(`/admin/slots/${s.id}`, { blocked: !s.blocked }, s.blocked ? 'Slot reopened.' : 'Slot blocked.'))}
                    className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium"
                  >
                    {s.blocked ? 'Reopen' : 'Block'}
                  </button>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              setAsk({
                title: 'Add this slot?', confirmLabel: 'Add slot', run: addSlot,
                body: `${formatDate(date)} at ${formatTime(time)}, 30 minutes.`,
              })
            }}
            className="flex flex-wrap items-center gap-2">
            <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className={`${box} !w-40`} />
            <button disabled={busy} className="rounded-lg bg-teal-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50">Add 30-min slot</button>
          </form>
        </>
      )}

      {hospitalId && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setAsk({
              title: 'Add this doctor?', confirmLabel: 'Add doctor', run: addDoctor,
              body: `${newDoctor.name}, ${departments.find((d) => String(d.id) === newDoctor.departmentId)?.name}. Check the spelling before adding.`,
            })
          }}
          className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="font-semibold text-slate-900">Add a doctor</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <input className={box} placeholder="Doctor's name" required value={newDoctor.name} onChange={(e) => setNewDoctor({ ...newDoctor, name: e.target.value })} />
            <input className={box} type="number" min="0" max="60" placeholder="Years of experience" required value={newDoctor.experience} onChange={(e) => setNewDoctor({ ...newDoctor, experience: e.target.value })} />
            <select className={box} required value={newDoctor.departmentId} onChange={(e) => setNewDoctor({ ...newDoctor, departmentId: e.target.value })}>
              <option value="">Department</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <button disabled={busy} className="rounded-lg bg-teal-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50">Add doctor</button>
        </form>
      )}
    </div>
  )
}
