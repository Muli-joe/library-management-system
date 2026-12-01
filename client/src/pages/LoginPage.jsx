import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [status, setStatus] = useState({ loading: false, error: '' })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus({ loading: true, error: '' })
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Login failed')
      localStorage.setItem('library_access_token', data.access_token)

      const profileResponse = await fetch(`${API_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${data.access_token}` },
      })
      if (profileResponse.ok) {
        localStorage.setItem('library_user', JSON.stringify(await profileResponse.json()))
      }

      navigate(location.state?.from || '/', { replace: true })
    } catch (error) {
      setStatus({ loading: false, error: error.message })
    }
  }

  return (
    <main className="auth-page">
      <Navbar />
      <section className="auth-card">
        <p className="eyebrow">Welcome back</p>
        <h1>Log in</h1>
        <form onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label>
            Password
            <input type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </label>
          {status.error && <p className="form-error" role="alert">{status.error}</p>}
          <button className="primary-button" type="submit" disabled={status.loading}>
            {status.loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>
        <p className="auth-switch">New to the library? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  )
}
