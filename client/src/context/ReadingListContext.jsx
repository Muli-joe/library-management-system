import { useEffect, useMemo, useReducer } from 'react'
import {
  READING_LIST_ACTIONS,
  READING_LIST_STORAGE_KEY,
  ReadingListContext,
} from './readingListStore'

function readingListReducer(state, action) {
  switch (action.type) {
    case READING_LIST_ACTIONS.ADD_BOOK:
      return state.some((item) => String(item.id) === String(action.book.id))
        ? state
        : [...state, action.book]
    case READING_LIST_ACTIONS.REMOVE_BOOK:
      return state.filter((item) => String(item.id) !== String(action.bookId))
    case READING_LIST_ACTIONS.CLEAR_LIST:
      return []
    default:
      return state
  }
}

function getInitialReadingList() {
  try {
    const stored = localStorage.getItem(READING_LIST_STORAGE_KEY)
    const parsed = stored ? JSON.parse(stored) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    getInitialReadingList,
  )

  useEffect(() => {
    localStorage.setItem(READING_LIST_STORAGE_KEY, JSON.stringify(readingList))
  }, [readingList])

  const value = useMemo(() => ({
    readingList,
    addBook: (book) => {
      dispatch({ type: READING_LIST_ACTIONS.ADD_BOOK, book })
    },
    removeBook: (bookId) => {
      dispatch({ type: READING_LIST_ACTIONS.REMOVE_BOOK, bookId })
    },
    clearList: () => {
      dispatch({ type: READING_LIST_ACTIONS.CLEAR_LIST })
    },
  }), [readingList])

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  )
}
