import { useState } from 'react'
import Dialog from './components/Dialog'
import { CalendarCheck, LogOut, User } from 'lucide-react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import AdminPage from './pages/AdminPage'
import AuthPage from './pages/AuthPage'
import Home from './pages/Home'
import HospitalPage from './pages/HospitalPage'
import MyAppointments from './pages/MyAppointments'

const pill = 'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition'

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')))

  const login = ({ token, name, email, role, hospitalId }) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify({ name, email, role, hospitalId }))
    setUser({ name, email, role, hospitalId })
  }

  const [leaving, setLeaving] = useState(false)

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.clear()
    window.location.assign('/')
  }

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
        <nav className="sticky top-0 z-10 border-b-2 border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
                        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-900">
              <img src="/logo.svg" alt="" className="size-9" />
              <span>Doc<span className="text-teal-600">Bridge</span></span>
            </Link>
            {user ? (
              <div className="flex flex-wrap items-center gap-2">
                <Link to={user.role === 'ADMIN' ? '/admin' : '/appointments'} className={`${pill} bg-teal-600 text-white hover:bg-teal-700`}>
                  <CalendarCheck className="size-4" /> {user.role === 'ADMIN' ? 'Staff panel' : 'My Appointments'}
                </Link>
                <span className={`${pill} border border-slate-200 bg-slate-50 text-slate-700`}>
                  <User className="size-4" /> {user.name}
                </span>
                <button onClick={() => setLeaving(true)} className={`${pill} border border-slate-200 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600`}>
                  <LogOut className="size-4" /> Log out
                </button>
              </div>
            ) : (
              <Link to="/login" className={`${pill} bg-teal-600 text-white hover:bg-teal-700`}>Log in</Link>
            )}
          </div>
        </nav>

        {leaving && (
          <Dialog tone="warning" title="Log out?" confirmLabel="Log out" cancelLabel="Stay" onConfirm={logout} onClose={() => setLeaving(false)}>
            You will need to log in again to book or manage appointments.
          </Dialog>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 p-4">
          <Routes>
            <Route path="/" element={user?.role === 'ADMIN' ? <Navigate to="/admin" replace /> : <Home />} />
            <Route path="/hospitals/:id" element={<HospitalPage user={user} />} />
            <Route path="/appointments" element={<MyAppointments user={user} />} />
            <Route path="/admin" element={<AdminPage user={user} />} />
            <Route path="/login" element={<AuthPage key="login" mode="login" onLogin={login} />} />
            <Route path="/register" element={<AuthPage key="register" mode="register" onLogin={login} />} />
          </Routes>
        </main>

        <footer className="mt-10 bg-slate-900 text-slate-300">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-5 text-sm">
            <p>© 2026 Vishnu Vijay. All rights reserved.</p>
            <p>Demo project · Sample data only · Emergency? Call 108</p>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  )
}