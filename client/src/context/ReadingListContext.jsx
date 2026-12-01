import { useEffect, useMemo, useState } from 'react'
import { READING_LIST_STORAGE_KEY, ReadingListContext } from './readingListStore'

export function ReadingListProvider({ children }) {
  const [readingList, setReadingList] = useState(() => {
    try {
      const stored = localStorage.getItem(READING_LIST_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(READING_LIST_STORAGE_KEY, JSON.stringify(readingList))
  }, [readingList])

  const value = useMemo(() => ({
    readingList,
    addBook: (book) => {
      setReadingList((current) =>
        current.some((item) => String(item.id) === String(book.id))
          ? current
          : [...current, book],
      )
    },
    removeBook: (bookId) => {
      setReadingList((current) =>
        current.filter((item) => String(item.id) !== String(bookId)),
      )
    },
    clearList: () => setReadingList([]),
  }), [readingList])

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  )
}
