import { Link } from 'react-router-dom'

const coverColors = {
  Fantasy: ['#5d3a73', '#b66c75'],
  'Science Fiction': ['#17465d', '#45a09a'],
  Mystery: ['#3f414b', '#9a6a47'],
  Biography: ['#6d5034', '#c69d62'],
}

export default function BookCard({ book }) {
  const genreName = book.genre?.name || 'Library'
  const [start, end] = coverColors[genreName] || ['#315c64', '#82a58d']

  return (
    <Link className="book-card" to={`/books/${book.id}`}>
      <div
        className="book-cover"
        style={{ background: `linear-gradient(145deg, ${start}, ${end})` }}
      >
        {book.coverImage ? (
          <img src={book.coverImage} alt="" />
        ) : (
          <div className="cover-art">
            <span className="cover-genre">{genreName}</span>
            <strong>{book.title}</strong>
            <small>{book.author}</small>
          </div>
        )}
        <span className="availability">
          {book.availableCopies > 0 ? `${book.availableCopies} available` : 'Unavailable'}
        </span>
      </div>
      <h2>{book.title}</h2>
      <p>{book.author}</p>
    </Link>
  )
}
