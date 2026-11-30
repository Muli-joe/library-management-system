import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function BookDetail() {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    fetch(`${API_URL}/books/${id}`)
      .then((response) => {
        if (!response.ok) throw new Error('Book not found')
        return response.json()
      })
      .then(setBook)
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <main className="detail-page"><div className="detail-loading">Loading book...</div></main>
  if (error || !book) {
    return (
      <main className="detail-page">
        <div className="state-message">
          <strong>{error || 'Book not found'}</strong>
          <Link to="/">Back to catalog</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="detail-page">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark">L</span>
          <span>Library</span>
        </Link>
      </header>
      <section className="book-detail">
        <Link className="back-link" to="/">← Back to catalog</Link>
        <div className="detail-layout">
          <div className="detail-cover">
            {book.coverImage
              ? <img src={book.coverImage} alt={`Cover of ${book.title}`} />
              : <div className="detail-cover-art"><span>{book.genre?.name}</span><strong>{book.title}</strong><small>{book.author}</small></div>}
          </div>
          <div className="detail-content">
            <p className="eyebrow">{book.genre?.name}</p>
            <h1>{book.title}</h1>
            <p className="detail-author">by {book.author}</p>
            <p className="detail-description">{book.description}</p>
            <dl className="book-meta">
              <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>
              <div><dt>Copies</dt><dd>{book.availableCopies} of {book.totalCopies} available</dd></div>
            </dl>
            <span className={book.availableCopies > 0 ? 'detail-status available' : 'detail-status'}>
              {book.availableCopies > 0 ? 'Available to borrow' : 'Currently unavailable'}
            </span>
          </div>
        </div>
      </section>
    </main>
  )
}
