import { createContext } from 'react'

export const ReadingListContext = createContext(null)
export const READING_LIST_STORAGE_KEY = 'library-reading-list'
export const READING_LIST_ACTIONS = {
  ADD_BOOK: 'ADD_BOOK',
  REMOVE_BOOK: 'REMOVE_BOOK',
  CLEAR_LIST: 'CLEAR_LIST',
}
