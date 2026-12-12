import { useState } from 'react'
import { HeartPulse } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api, { errorMessage } from '../api'

const input = 'w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100'

export default function AuthPage({ mode, onLogin }) {
  const isRegister = mode === 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const { data } = await api.post(`/auth/${mode}`, form)
      onLogin(data)
      navigate(location.state?.from || '/', { replace: true, state: location.state?.back })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-8 max-w-sm space-y-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="text-center">
        <span className="inline-block rounded-2xl bg-teal-600 p-3 text-white"><HeartPulse className="size-7" /></span>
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