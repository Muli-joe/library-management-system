import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [status, setStatus] = useState({ loading: false, error: '', success: '' })

  const submit = async (event) => {
    event.preventDefault()
    setStatus({ loading: true, error: '', success: '' })
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Registration failed')
      setStatus({ loading: false, error: '', success: 'Account created. You can now log in.' })
      window.setTimeout(() => navigate('/login'), 700)
    } catch (error) {
      setStatus({ loading: false, error: error.message, success: '' })
    }
  }

  return (
    <main className="auth-page">
      <Navbar />
      <section className="auth-card">
        <p className="eyebrow">Join the library</p>
        <h1>Create account</h1>
        <form onSubmit={submit}>
          <label>
            Email
            <input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label>
            Password
            <input type="password" minLength="8" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </label>
          {status.error && <p className="form-error" role="alert">{status.error}</p>}
          {status.success && <p className="form-success" role="status">{status.success}</p>}
          <button className="primary-button" type="submit" disabled={status.loading}>
            {status.loading ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </section>
    </main>
  )
}
