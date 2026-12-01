import { useContext } from 'react'
import { ReadingListContext } from './readingListStore'

export function useReadingList() {
  const context = useContext(ReadingListContext)
  if (!context) throw new Error('useReadingList must be used within ReadingListProvider')
  return context
}
