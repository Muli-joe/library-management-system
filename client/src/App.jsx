import { Route, Routes } from 'react-router-dom'
import BookPage from './pages/BookPage'
import BookDetail from './pages/BookDetail'
import './App.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<BookPage />} />
      <Route path="/books" element={<BookPage />} />
      <Route path="/books/:id" element={<BookDetail />} />
    </Routes>
  )
}

export default App
