import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

function Layout({ children, searchQuery = '', onSearchSubmit, showSearch = true }) {
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const navigate = useNavigate();

  // Keep input synced if parent resets or updates the search query
  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(localQuery.trim());
    } else {
      const trimmed = localQuery.trim();
      navigate(trimmed ? `/?title=${encodeURIComponent(trimmed)}` : '/');
    }
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label="HotelStay Home">
            <span className="brand-name">HotelStay</span>
          </Link>

          {showSearch && (
            <form className="header-search" onSubmit={handleSubmit} role="search">
              <label htmlFor="header-search-input" className="sr-only">
                Search hotels by title
              </label>
              <input
                id="header-search-input"
                type="search"
                className="header-search-input"
                placeholder="Search"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary header-search-btn" aria-label="Search hotels">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <line x1="20" y1="20" x2="16.2" y2="16.2" />
                </svg>
              </button>
            </form>
          )}

          <nav className="header-actions" aria-label="Primary navigation">
            <Link to="/add" className="btn btn-header-action">
              <span aria-hidden="true">+</span>
              <span>Add Hotel</span>
            </Link>
          </nav>
        </div>
      </header>

      <div className="app-main">{children}</div>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <p className="footer-logo">HotelStay</p>
              <p className="footer-copy">
                &copy; {new Date().getFullYear()} Copyright:
                <br />
                HotelStay Management
              </p>
            </div>

            <div className="footer-col">
              <h2 className="footer-heading">Hotels</h2>
              <ul className="footer-list">
                <li>
                  <Link to="/">All Hotels</Link>
                </li>
                <li>
                  <Link to="/add">Add Hotel</Link>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h2 className="footer-heading">About</h2>
              <p className="footer-note">
                Search hotels by title, filter by price range, and manage listings with map locations.
              </p>
            </div>
          </div>

          <div className="footer-bottom">
            <p>Hotel List Page &middot; Responsive CRUD UI</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
