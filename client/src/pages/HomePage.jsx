import { useEffect, useState } from 'react'
import BookGrid from '../components/BookGrid'
import SearchBar from '../components/SearchBar'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function HomePage() {
  const [genreRequest, setGenreRequest] = useState(0)
  const [genreResult, setGenreResult] = useState({
    request: -1,
    status: 'loading',
    genres: [],
    error: '',
  })
  const [genreId, setGenreId] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('title')

  useEffect(() => {
    let cancelled = false

    fetch(`${API_URL}/genres`)
      .then((response) => {
        if (!response.ok) throw new Error('Could not load genres')
        return response.json()
      })
      .then((result) => {
        if (!cancelled) {
          setGenreResult({
            request: genreRequest,
            status: 'success',
            genres: result,
            error: '',
          })
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setGenreResult({
            request: genreRequest,
            status: 'error',
            genres: [],
            error: requestError.message,
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [genreRequest])

  const genresLoading =
    genreResult.request !== genreRequest || genreResult.status === 'loading'
  const genres = genreResult.request === genreRequest &&
    genreResult.status === 'success'
    ? genreResult.genres
    : []
  const genresError = genreResult.request === genreRequest &&
    genreResult.status === 'error'
    ? genreResult.error
    : ''

  return (
    <main className="catalog-page">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Library home">
          <span className="brand-mark">L</span>
          <span>Library</span>
        </a>
        <nav aria-label="Primary navigation">
          <a className="nav-link active" href="/">Catalog</a>
        </nav>
      </header>

      <section className="catalog">
        <div className="catalog-heading">
          <div>
            <p className="eyebrow">Discover your next read</p>
            <h1>Library Catalog</h1>
          </div>
          <label className="sort-control">
            <span>Sort by</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="title">Title</option>
              <option value="author">Author</option>
            </select>
          </label>
        </div>

        <SearchBar onSearch={setSearch} />

        <div className="genre-filter" aria-label="Filter by genre">
          <button
            type="button"
            className={genreId === '' ? 'genre-chip active' : 'genre-chip'}
            onClick={() => setGenreId('')}
          >
            All
          </button>
          {genres.map((genre) => (
            <button
              type="button"
              key={genre.id}
              className={String(genreId) === String(genre.id) ? 'genre-chip active' : 'genre-chip'}
              onClick={() => setGenreId(String(genre.id))}
            >
              {genre.name}
            </button>
          ))}
        </div>
        {genresLoading && <p className="genre-feedback" role="status">Loading genres...</p>}
        {genresError && (
          <p className="genre-feedback error-state" role="alert">
            {genresError}{' '}
            <button type="button" onClick={() => setGenreRequest((request) => request + 1)}>
              Try again
            </button>
          </p>
        )}
        {!genresLoading && !genresError && genres.length === 0 && (
          <p className="genre-feedback">No genres available.</p>
        )}

        <BookGrid genreId={genreId} search={search} sort={sort} />
      </section>
    </main>
  )
}
