import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout.jsx';
import HotelCard from '../components/HotelCard.jsx';
import Pagination from '../components/Pagination.jsx';
import {
  fetchHotels,
  removeHotel,
  selectHotelsState,
} from '../store/hotelSlice.js';

const ITEMS_PER_PAGE = 5;
const SLIDER_MAX = 500;

function HotelListPage() {
  const dispatch = useDispatch();
  const { items: hotels, total, loading, error, deletingId } = useSelector(selectHotelsState);

  const [searchQuery, setSearchQuery] = useState('');
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [appliedMinPrice, setAppliedMinPrice] = useState('');
  const [appliedMaxPrice, setAppliedMaxPrice] = useState('');
  const [priceOpen, setPriceOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [notice, setNotice] = useState(null); // { type: 'success' | 'error', text: string }

  const sliderValue =
    maxPriceInput === '' || Number.isNaN(Number(maxPriceInput))
      ? SLIDER_MAX
      : Math.min(SLIDER_MAX, Math.max(0, Number(maxPriceInput)));

  const loadHotels = useCallback(
    (page = currentPage) => {
      dispatch(
        fetchHotels({
          title: searchQuery,
          minPrice: appliedMinPrice,
          maxPrice: appliedMaxPrice,
          offset: (page - 1) * ITEMS_PER_PAGE,
          limit: ITEMS_PER_PAGE,
        })
      );
    },
    [dispatch, searchQuery, appliedMinPrice, appliedMaxPrice, currentPage]
  );

  useEffect(() => {
    loadHotels(currentPage);
  }, [loadHotels, currentPage]);

  const totalPages = Math.max(1, Math.ceil(total / ITEMS_PER_PAGE));

  const handleSearchSubmit = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
    setNotice(null);
  };

  const handleApplyPrice = (e) => {
    e.preventDefault();
    setAppliedMinPrice(minPriceInput.trim());
    setAppliedMaxPrice(maxPriceInput.trim());
    setCurrentPage(1);
    setNotice(null);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setAppliedMinPrice('');
    setAppliedMaxPrice('');
    setCurrentPage(1);
    setNotice(null);
  };

  const handleDeleteClick = async (hotel) => {
    setNotice(null);
    try {
      await dispatch(removeHotel(hotel.id)).unwrap();
      setNotice({
        type: 'success',
        text: `Deleted "${hotel.title}" successfully.`,
      });

      // If we deleted the only hotel on a page > 1, step back one page
      if (hotels.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        loadHotels(currentPage);
      }
    } catch (errMessage) {
      setNotice({
        type: 'error',
        text: typeof errMessage === 'string' ? errMessage : 'Failed to delete hotel.',
      });
    }
  };

  const hasActiveFilters =
    searchQuery !== '' || appliedMinPrice !== '' || appliedMaxPrice !== '';

  return (
    <Layout searchQuery={searchQuery} onSearchSubmit={handleSearchSubmit}>
      <section className="page-banner">
        <div className="container">
          <h1 className="page-banner-title">Hotels</h1>
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">&gt;</span>
            <span aria-current="page">Hotels</span>
          </nav>
        </div>
      </section>

      <main className="container list-layout">
        <aside className="filter-sidebar" aria-label="Price filter">
          <form className="filter-card" onSubmit={handleApplyPrice}>
            <button
              type="button"
              className="filter-accordion-header"
              onClick={() => setPriceOpen((prev) => !prev)}
              aria-expanded={priceOpen}
              aria-controls="price-filter-body"
            >
              <span>Price</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`filter-chevron ${priceOpen ? 'is-open' : ''}`}
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {priceOpen && (
              <div id="price-filter-body" className="filter-card-body">
                <div className="filter-slider-wrap">
                  <label htmlFor="price-range-slider" className="sr-only">
                    Maximum price slider
                  </label>
                  <input
                    id="price-range-slider"
                    type="range"
                    min="0"
                    max={SLIDER_MAX}
                    step="5"
                    value={sliderValue}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    className="filter-range-slider"
                  />
                </div>

                <div className="filter-price-row">
                  <div className="filter-field">
                    <label htmlFor="min-price">Min</label>
                    <input
                      id="min-price"
                      type="number"
                      min="0"
                      step="any"
                      placeholder="$0"
                      value={minPriceInput}
                      onChange={(e) => setMinPriceInput(e.target.value)}
                    />
                  </div>

                  <div className="filter-field">
                    <label htmlFor="max-price">Max</label>
                    <input
                      id="max-price"
                      type="number"
                      min="0"
                      step="any"
                      placeholder="$1,000"
                      value={maxPriceInput}
                      onChange={(e) => setMaxPriceInput(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-outline-secondary btn-block filter-apply-btn">
                  APPLY
                </button>

                {hasActiveFilters && (
                  <button
                    type="button"
                    className="btn-link filter-clear-btn"
                    onClick={handleClearFilters}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </form>
        </aside>

        <section className="list-content" aria-label="Hotel listings">
          <div className="list-toolbar">
            <p className="list-count">
              {loading ? 'Loading hotels...' : `${total} ${total === 1 ? 'hotel' : 'hotels'} found`}
            </p>
          </div>

          {notice && (
            <div
              className={`inline-notice ${notice.type === 'error' ? 'is-error' : 'is-success'}`}
              role={notice.type === 'error' ? 'alert' : 'status'}
            >
              <span>{notice.text}</span>
              <button
                type="button"
                className="notice-dismiss"
                onClick={() => setNotice(null)}
                aria-label="Dismiss message"
              >
                &times;
              </button>
            </div>
          )}

          {loading ? (
            <div className="status-card" role="status" aria-live="polite">
              <div className="spinner" aria-hidden="true" />
              <p>Loading hotels...</p>
            </div>
          ) : error ? (
            <div className="status-card is-error" role="alert">
              <h2>Could not load hotels</h2>
              <p>{error}</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => loadHotels(currentPage)}
              >
                Try Again
              </button>
            </div>
          ) : hotels.length === 0 ? (
            <div className="empty-state">
              <h2>No hotels found</h2>
              <p>
                {hasActiveFilters
                  ? 'Try clearing or adjusting your title search or price range.'
                  : 'No hotels have been added yet. Click below to create the first one.'}
              </p>
              {hasActiveFilters ? (
                <button type="button" className="btn btn-primary" onClick={handleClearFilters}>
                  Reset filters
                </button>
              ) : (
                <Link to="/add" className="btn btn-primary">
                  + Add Hotel
                </Link>
              )}
            </div>
          ) : (
            <div className="hotel-list">
              {hotels.map((hotel) => (
                <HotelCard
                  key={hotel.id}
                  hotel={hotel}
                  onDelete={handleDeleteClick}
                  isDeleting={String(deletingId) === String(hotel.id)}
                />
              ))}
            </div>
          )}

          {!loading && !error && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </section>
      </main>
    </Layout>
  );
}

export default HotelListPage;
