import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useReadingList } from '../context/useReadingList'

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList()

  return (
    <main className="catalog-page">
      <Navbar />
      <section className="catalog reading-list-page">
        <div className="catalog-heading">
          <div>
            <p className="eyebrow">Saved for later</p>
            <h1>My Reading List</h1>
          </div>
          {readingList.length > 0 && (
            <button type="button" className="text-button" onClick={clearList}>Clear list</button>
          )}
        </div>
        {readingList.length === 0 ? (
          <div className="state-message">
            <strong>Your reading list is empty</strong>
            <span>Browse the catalog and save a book for later.</span>
            <Link to="/">Explore books</Link>
          </div>
        ) : (
          <div className="reading-list">
            {readingList.map((book) => (
              <article className="reading-list-item" key={book.id}>
                <div>
                  <p className="eyebrow">{book.genre?.name}</p>
                  <h2>{book.title}</h2>
                  <p>{book.author}</p>
                </div>
                <div className="reading-list-actions">
                  <Link className="secondary-button" to={`/books/${book.id}`}>View book</Link>
                  <button type="button" className="remove-button" onClick={() => removeBook(book.id)}>Remove</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
