import { NavLink, useNavigate } from 'react-router-dom'
import { useReadingList } from '../context/useReadingList'

export default function Navbar() {
  const navigate = useNavigate()
  const { readingList } = useReadingList()
  const token = localStorage.getItem('library_access_token')

  const logout = () => {
    localStorage.removeItem('library_access_token')
    localStorage.removeItem('library_user')
    navigate('/login')
  }

  return (
    <header className="topbar">
      <NavLink className="brand" to="/" aria-label="Library home">
        <span className="brand-mark">L</span>
        <span>Library</span>
      </NavLink>
      <nav className="primary-nav" aria-label="Primary navigation">
        <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/">
          Catalog
        </NavLink>
        <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/reading-list">
          Reading list
          {readingList.length > 0 && <span className="nav-count">{readingList.length}</span>}
        </NavLink>
        <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/spaces">
          Book a space
        </NavLink>
      </nav>
      {token ? (
        <button type="button" className="nav-action" onClick={logout}>Log out</button>
      ) : (
        <NavLink className="nav-action" to="/login">Log in</NavLink>
      )}
    </header>
  )
}
