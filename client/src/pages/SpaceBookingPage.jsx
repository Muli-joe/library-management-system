import { useState } from 'react'
import Navbar from '../components/Navbar'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function SpaceBookingPage() {
  const [today] = useState(() => new Date().toISOString().slice(0, 10))
  const [form, setForm] = useState({
    space: 'Reading Room',
    date: today,
    startTime: '09:00',
    endTime: '10:00',
  })
  const [message, setMessage] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (form.endTime <= form.startTime) {
      setMessage('End time must be after the start time.')
      return
    }
    const token = localStorage.getItem('library_access_token')
    try {
      setMessage('')
      const startTime = new Date(`${form.date}T${form.startTime}:00`).toISOString()
      const endTime = new Date(`${form.date}T${form.endTime}:00`).toISOString()
      const response = await fetch(`${API_URL}/space-bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ space: form.space, startTime, endTime }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not reserve the space')
      setMessage(`Space reserved: ${form.space}, ${form.date}, ${form.startTime}-${form.endTime}`)
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <main className="catalog-page">
      <Navbar />
      <section className="booking-page">
        <div className="catalog-heading">
          <div>
            <p className="eyebrow">Plan your visit</p>
            <h1>Book a Space</h1>
          </div>
        </div>
        <form className="booking-card" onSubmit={submit}>
          <label>
            Space
            <select value={form.space} onChange={(event) => setForm({ ...form, space: event.target.value })}>
              <option>Reading Room</option>
              <option>Study Room A</option>
              <option>Study Room B</option>
              <option>Group Study Hall</option>
            </select>
          </label>
          <label>
            Date
            <input type="date" min={today} required value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
          </label>
          <div className="time-grid">
            <label>
              Start time
              <input type="time" required value={form.startTime} onChange={(event) => setForm({ ...form, startTime: event.target.value })} />
            </label>
            <label>
              End time
              <input type="time" required value={form.endTime} onChange={(event) => setForm({ ...form, endTime: event.target.value })} />
            </label>
          </div>
          {message && <p className={message.startsWith('Space reserved') ? 'form-success' : 'form-error'} role="status">{message}</p>}
          <button type="submit" className="primary-button">Reserve space</button>
        </form>
      </section>
    </main>
  )
}
