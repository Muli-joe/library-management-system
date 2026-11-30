import { useEffect, useState } from 'react'

export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState('')

  useEffect(() => {
    const timeout = window.setTimeout(() => onSearch(value), 350)
    return () => window.clearTimeout(timeout)
  }, [value, onSearch])

  return (
    <label className="search-bar">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 4 4" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search by title or author..."
        aria-label="Search books"
      />
    </label>
  )
}
