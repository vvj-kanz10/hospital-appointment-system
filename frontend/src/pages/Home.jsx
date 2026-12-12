import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api'
import AssistPanel from '../components/AssistPanel'
import HospitalList from '../components/HospitalList'

const box = 'rounded-lg border border-slate-300 bg-white px-3 py-2'

export default function Home() {
  const [mode, setMode] = useState('assist')
  const [departments, setDepartments] = useState([])
  const [departmentId, setDepartmentId] = useState('')
  const [city, setCity] = useState('')
  const [coords, setCoords] = useState(null)
  const [hospitals, setHospitals] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/departments')
      .then((res) => setDepartments(res.data))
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

  const tab = (value, label) => (
    <button
      onClick={() => setMode(value)}
      className={`rounded-full px-4 py-2 text-sm ${mode === value ? 'bg-teal-600 text-white' : 'bg-white shadow'}`}
    >
      {label}
    </button>
  )

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Find a hospital</h1>
      <div className="flex gap-2">
        {tab('assist', 'Describe my problem')}
        {tab('manual', "I'll choose myself")}
      </div>

      <div className="flex flex-wrap gap-3">
        {mode === 'manual' && (
          <select className={box} value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
            <option value="">All departments</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        )}
        <select className={box} value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">All cities</option>
          {['Kochi', 'Kottayam', 'Thrissur'].map((c) => <option key={c}>{c}</option>)}
        </select>
        <button onClick={locate} className={box}>
          {coords ? 'Sorted by distance ✓' : 'Use my location'}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {mode === 'assist'
        ? <AssistPanel city={city} coords={coords} />
        : <HospitalList hospitals={hospitals} departmentId={departmentId} />}
    </div>
  )
}