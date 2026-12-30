import { Link } from 'react-router-dom';
import { getImageUrl } from '../api/hotelApi.js';

// Truncate long descriptions cleanly for the list card snippet
function getShortDescription(text, maxLength = 145) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trim()}...`;
}

function formatPrice(price) {
  const numeric = Number(price);
  if (Number.isNaN(numeric)) return '$0.00';
  return `$${numeric.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function HotelCard({ hotel, onDelete, isDeleting = false }) {
  const shortDescription = getShortDescription(hotel.description);

  return (
    <article className="hotel-card">
      <img
        src={getImageUrl(hotel.image)}
        alt={`Photo of ${hotel.title}`}
        className="hotel-card-image"
        loading="lazy"
      />

      <div className="hotel-card-body">
        <h3 className="hotel-card-title">
          <Link to={`/hotels/${hotel.id}`} className="hotel-card-link">
            {hotel.title}
          </Link>
        </h3>
        <p className="hotel-card-description">{shortDescription}</p>
      </div>

      <div className="hotel-card-aside">
        <div className="hotel-card-price-group">
          <p className="hotel-card-price">{formatPrice(hotel.price)}</p>
          <p className="hotel-card-price-note">per night</p>
        </div>

        <footer className="hotel-card-actions">
          <Link
            to={`/edit/${hotel.id}`}
            className="btn btn-primary btn-edit"
            aria-label={`Edit ${hotel.title}`}
          >
            EDIT
          </Link>
          <button
            type="button"
            className="btn btn-delete"
            aria-label={`Delete ${hotel.title}`}
            disabled={isDeleting}
            onClick={() => onDelete && onDelete(hotel)}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
            <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
          </button>
        </footer>
      </div>
    </article>
  );
}

export default HotelCard;
