import { useEffect, useState } from 'react'
import { Circle, CircleCheck, ListFilter, LocateFixed, MessageSquareText } from 'lucide-react'
import api, { errorMessage } from '../api'
import AssistPanel from '../components/AssistPanel'
import Hero from '../components/Hero'
import HospitalList from '../components/HospitalList'
import useStored from '../useStored'

const box = 'rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm'

const modes = [
  {
    value: 'assist', Icon: MessageSquareText, title: 'Assisted search',
    text: 'Not sure which doctor? Describe your problem and we suggest the department.',
    active: 'border-teal-600 bg-teal-50', icon: 'bg-teal-600', tick: 'text-teal-600',
  },
  {
    value: 'manual', Icon: ListFilter, title: 'Manual search',
    text: 'Know what you need? Choose the department and hospital yourself.',
    active: 'border-amber-500 bg-amber-50', icon: 'bg-amber-500', tick: 'text-amber-500',
  },
]

function Section({ title, note, children }) {
  return (
    <section className="space-y-4 border-t-2 border-slate-200 pt-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-500">{note}</p>
      </div>
      {children}
    </section>
  )
}

export default function Home() {
  const [mode, setMode] = useStored('mode', 'assist')
  const [departments, setDepartments] = useState([])
  const [departmentId, setDepartmentId] = useStored('departmentId', '')
  const [city, setCity] = useStored('city', '')
  const [coords, setCoords] = useStored('coords', null)
  const [cities, setCities] = useState([])
  const [hospitals, setHospitals] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/departments')
      .then((res) => setDepartments(res.data))
      .catch((err) => setError(errorMessage(err)))
    api.get('/hospitals')
      .then((res) => setCities([...new Set(res.data.map((h) => h.city))].sort()))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  useEffect(() => {
    const params = { departmentId: departmentId || undefined, city: city || undefined, ...coords }
    api.get('/hospitals', { params })
      .then((res) => setHospitals(res.data))
      .catch((err) => setError(errorMessage(err)))
  }, [departmentId, city, coords])

  const locate = () =>
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setError('Could not get your location. Pick a city instead.'),
    )

  return (
    <div className="space-y-8">
      <Hero />

      <Section title="Select how you would like to search" note="Assisted search is selected by default. You can switch at any time.">
        <div className="grid gap-4 sm:grid-cols-2">
          {modes.map(({ value, Icon, title, text, active, icon, tick }) => {
            const selected = mode === value
            return (
              <button
                key={value}
                onClick={() => setMode(value)}
                aria-pressed={selected}
                className={`flex items-start gap-4 rounded-2xl border-2 p-5 text-left transition ${selected ? active : 'border-slate-200 bg-white hover:border-slate-300'}`}
              >
                <span className={`rounded-xl p-3 text-white ${icon}`}><Icon className="size-6" /></span>
                <span className="flex-1">
                  <span className="block font-semibold text-slate-900">{title}</span>
                  <span className="mt-1 block text-sm text-slate-600">{text}</span>
                </span>
                {selected
                  ? <CircleCheck className={`size-6 shrink-0 ${tick}`} />
                  : <Circle className="size-6 shrink-0 text-slate-300" />}
              </button>
            )
          })}
        </div>
      </Section>

      <Section
        title={mode === 'assist' ? 'Describe your problem' : 'Browse hospitals'}
        note={mode === 'assist' ? 'Write in any language you are comfortable with.' : 'Filter by department, city or distance.'}
      >
        <div className="flex flex-wrap gap-3">
          {mode === 'manual' && (
            <select className={box} value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
              <option value="">All departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          )}
          <select className={box} value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">All cities</option>
            {cities.map((c) => <option key={c}>{c}</option>)}
          </select>
          <button onClick={locate} className={`${box} flex items-center gap-2`}>
            <LocateFixed className="size-4" />
            {coords ? 'Sorted by distance ✓' : 'Use my location'}
          </button>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        {mode === 'assist'
          ? <AssistPanel city={city} coords={coords} />
          : <HospitalList hospitals={hospitals} departmentId={departmentId} />}
      </Section>
    </div>
  )
}