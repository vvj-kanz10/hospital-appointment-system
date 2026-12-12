import { ChevronRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function HospitalList({ hospitals, departmentId, problem }) {
  if (hospitals.length === 0) return <p className="text-slate-500">No hospitals found. Try another city.</p>

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {hospitals.map((h) => (
        <Link
          key={h.id}
          to={`/hospitals/${h.id}${departmentId ? `?departmentId=${departmentId}` : ''}`}
          state={{ hospital: h.name, problem }}
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-slate-900">{h.name}</h3>
            <ChevronRight className="size-5 shrink-0 text-slate-300 group-hover:text-teal-600" />
          </div>
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
            <MapPin className="size-4" /> {h.address}
          </p>
          <div className="mt-4 flex gap-2 text-xs font-medium">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-teal-700">
              {h.doctorCount} doctor{h.doctorCount === 1 ? '' : 's'}
            </span>
            {h.distanceKm != null && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">{h.distanceKm} km away</span>
            )}
          </div>
        </Link>
      ))}
    </div>
  )
}