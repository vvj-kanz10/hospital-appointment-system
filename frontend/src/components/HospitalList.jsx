import { Link } from 'react-router-dom'

export default function HospitalList({ hospitals, departmentId, problem }) {
  if (hospitals.length === 0) return <p className="text-slate-500">No hospitals found.</p>

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {hospitals.map((h) => (
        <Link
          key={h.id}
          to={`/hospitals/${h.id}${departmentId ? `?departmentId=${departmentId}` : ''}`}
          state={{ hospital: h.name, problem }}
          className="rounded-xl bg-white p-4 shadow hover:shadow-md"
        >
          <h3 className="font-semibold">{h.name}</h3>
          <p className="text-sm text-slate-600">{h.address}</p>
          <p className="mt-2 text-sm text-teal-700">
            {h.doctorCount} doctor{h.doctorCount === 1 ? '' : 's'}
            {h.distanceKm != null && ` · ${h.distanceKm} km away`}
          </p>
        </Link>
      ))}
    </div>
  )
}