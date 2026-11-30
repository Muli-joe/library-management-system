import { useEffect, useState } from 'react'
import BookCard from './BookCard'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function BookGrid({ genreId, search, sort }) {
  const [result, setResult] = useState({
    requestKey: null,
    status: 'loading',
    books: [],
    error: '',
  })
  const requestKey = JSON.stringify([genreId, search])

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({ page: '1', limit: '100' })
    if (genreId) params.set('genreId', genreId)
    if (search) params.set('search', search)

    fetch(`${API_URL}/books?${params}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Could not load books')
        return response.json()
      })
      .then((responseData) => {
        setResult({
          requestKey,
          status: 'success',
          books: responseData.data || [],
          error: '',
        })
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setResult({
            requestKey,
            status: 'error',
            books: [],
            error: requestError.message,
          })
        }
      })

    return () => controller.abort()
  }, [genreId, search, requestKey])

  const loading = result.requestKey !== requestKey || result.status === 'loading'
  const error = result.requestKey === requestKey && result.status === 'error'
    ? result.error
    : ''
  const books = result.requestKey === requestKey && result.status === 'success'
    ? result.books
    : []

  const sortedBooks = [...books].sort((a, b) =>
    String(a[sort] || '').localeCompare(String(b[sort] || '')),
  )

  if (loading) {
    return (
      <div className="books-grid" aria-label="Loading books">
        {Array.from({ length: 8 }).map((_, index) => (
          <div className="book-skeleton" key={index}>
            <div className="skeleton-cover" />
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="state-message error-state">
        <strong>We couldn't load the catalog.</strong>
        <span>{error}</span>
        <button type="button" onClick={() => window.location.reload()}>Try again</button>
      </div>
    )
  }

  if (sortedBooks.length === 0) {
    return (
      <div className="state-message">
        <strong>No books found</strong>
        <span>Try another search or genre.</span>
      </div>
    )
  }

  return (
    <div className="books-grid">
      {sortedBooks.map((book) => <BookCard key={book.id} book={book} />)}
    </div>
  )
}
