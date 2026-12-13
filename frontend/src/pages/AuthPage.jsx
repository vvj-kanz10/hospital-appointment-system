import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api, { errorMessage } from '../api'
import Dialog from '../components/Dialog'

const input = 'w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100'

export default function AuthPage({ mode, onLogin }) {
  const isRegister = mode === 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [expired, setExpired] = useState(() => Boolean(sessionStorage.getItem('expired')))
  const navigate = useNavigate()
  const location = useLocation()

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const closeExpired = () => {
    sessionStorage.removeItem('expired')
    setExpired(false)
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const { data } = await api.post(`/auth/${mode}`, form)
      onLogin(data)
      const to = data.role === 'ADMIN' ? '/admin' : location.state?.from || '/'
      navigate(to, { replace: true, state: location.state?.back })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto my-[8vh] max-w-sm space-y-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      {expired && (
        <Dialog title="Session expired" onClose={closeExpired}>Please log in again to continue.</Dialog>
      )}
      <div className="text-center">
                <img src="/logo.svg" alt="DocBridge" className="mx-auto size-14" />
        <h1 className="mt-3 text-2xl font-bold text-slate-900">{isRegister ? 'Create account' : 'Welcome back'}</h1>
        <p className="text-sm text-slate-500">{isRegister ? 'Register to book appointments' : 'Log in to book and manage appointments'}</p>
      </div>
      {isRegister && (
        <input className={input} name="name" placeholder="Name" value={form.name} onChange={change} required />
      )}
      <input className={input} name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
      <input className={input} name="password" type="password" placeholder="Password (6+ characters)" value={form.password} onChange={change} minLength={6} required />
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-teal-600 py-3 font-medium text-white hover:bg-teal-700 disabled:opacity-60">
        {busy ? 'Please wait...' : isRegister ? 'Register' : 'Log in'}
      </button>
      <p className="text-center text-sm text-slate-600">
        {isRegister ? 'Already have an account? ' : 'New here? '}
        <Link className="font-medium text-teal-700" to={isRegister ? '/login' : '/register'} state={location.state}>
          {isRegister ? 'Log in' : 'Register'}
        </Link>
      </p>
    </form>
  )
}