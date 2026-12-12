import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api, { errorMessage } from '../api'

const input = 'w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-teal-600'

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
    <form onSubmit={submit} className="mx-auto mt-10 max-w-sm space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-2xl font-semibold">{isRegister ? 'Create account' : 'Log in'}</h1>
      {isRegister && (
        <input className={input} name="name" placeholder="Name" value={form.name} onChange={change} required />
      )}
      <input className={input} name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
      <input className={input} name="password" type="password" placeholder="Password (6+ characters)" value={form.password} onChange={change} minLength={6} required />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-teal-600 py-2 font-medium text-white hover:bg-teal-700 disabled:opacity-60">
        {busy ? 'Please wait...' : isRegister ? 'Register' : 'Log in'}
      </button>
      <p className="text-sm text-slate-600">
        {isRegister ? 'Already have an account? ' : 'New here? '}
        <Link className="text-teal-700 underline" to={isRegister ? '/login' : '/register'} state={location.state}>
          {isRegister ? 'Log in' : 'Register'}
        </Link>
      </p>
    </form>
  )
}