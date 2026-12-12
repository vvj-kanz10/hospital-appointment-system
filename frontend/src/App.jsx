import { useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import Home from './pages/Home'
import HospitalPage from './pages/HospitalPage'
import MyAppointments from './pages/MyAppointments'

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')))

  const login = ({ token, name, email, role }) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify({ name, email, role }))
    setUser({ name, email, role })
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.clear()
    window.location.assign('/')
    setUser(null)
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <nav className="flex items-center justify-between bg-white px-4 py-3 shadow-sm">
          <Link to="/" className="text-lg font-semibold text-teal-700">Hospital Assist</Link>
          {user ? (
            <div className="flex items-center gap-4 text-sm">
              <Link to="/appointments" className="text-teal-700">My appointments</Link>
              <span>Hi, {user.name}</span>
              <button onClick={logout} className="text-teal-700">Log out</button>
            </div>
          ) : (
            <Link to="/login" className="text-sm text-teal-700">Log in</Link>
          )}
        </nav>
        <main className="mx-auto max-w-4xl p-4">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/hospitals/:id" element={<HospitalPage user={user} />} />
            <Route path="/appointments" element={<MyAppointments user={user} />} />
            <Route path="/login" element={<AuthPage key="login" mode="login" onLogin={login} />} />
            <Route path="/register" element={<AuthPage key="register" mode="register" onLogin={login} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}