import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout.jsx';
import HotelCard from '../components/HotelCard.jsx';
import Pagination from '../components/Pagination.jsx';
import { deleteHotel, selectAllHotels } from '../store/hotelSlice.js';

const ITEMS_PER_PAGE = 5;

function HotelListPage() {
  const dispatch = useDispatch();
  const hotels = useSelector(selectAllHotels);

  const [searchQuery, setSearchQuery] = useState('');
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [appliedMinPrice, setAppliedMinPrice] = useState('');
  const [appliedMaxPrice, setAppliedMaxPrice] = useState('');
  const [priceOpen, setPriceOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [notice, setNotice] = useState('');

  const SLIDER_MAX = 500;
  const sliderValue =
    maxPriceInput === '' || Number.isNaN(Number(maxPriceInput))
      ? SLIDER_MAX
      : Math.min(SLIDER_MAX, Math.max(0, Number(maxPriceInput)));

  // Filter hotels from Redux store in memory (API filtering comes in Module 8)
  const filteredHotels = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const min = appliedMinPrice === '' ? null : Number(appliedMinPrice);
    const max = appliedMaxPrice === '' ? null : Number(appliedMaxPrice);

    return hotels.filter((hotel) => {
      const matchesTitle = query === '' || hotel.title.toLowerCase().includes(query);
      const matchesMin = min === null || Number.isNaN(min) || hotel.price >= min;
      const matchesMax = max === null || Number.isNaN(max) || hotel.price <= max;
      return matchesTitle && matchesMin && matchesMax;
    });
  }, [hotels, searchQuery, appliedMinPrice, appliedMaxPrice]);

  const totalPages = Math.max(1, Math.ceil(filteredHotels.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const visibleHotels = filteredHotels.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSearchSubmit = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
    setNotice('');
  };

  const handleApplyPrice = (e) => {
    e.preventDefault();
    setAppliedMinPrice(minPriceInput.trim());
    setAppliedMaxPrice(maxPriceInput.trim());
    setCurrentPage(1);
    setNotice('');
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setAppliedMinPrice('');
    setAppliedMaxPrice('');
    setCurrentPage(1);
    setNotice('');
  };

  const handleDeleteClick = (hotel) => {
    dispatch(deleteHotel(hotel.id));
    setNotice(`Deleted "${hotel.title}" from the list. (Reloading resets sample data until Module 8.)`);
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
              {filteredHotels.length} {filteredHotels.length === 1 ? 'hotel' : 'hotels'} found
            </p>
          </div>

          {notice && (
            <div className="inline-notice" role="status">
              <span>{notice}</span>
              <button
                type="button"
                className="notice-dismiss"
                onClick={() => setNotice('')}
                aria-label="Dismiss message"
              >
                &times;
              </button>
            </div>
          )}

          {visibleHotels.length === 0 ? (
            <div className="empty-state">
              <h2>No hotels found</h2>
              <p>Try clearing or adjusting your title search or price range.</p>
              {hasActiveFilters && (
                <button type="button" className="btn btn-primary" onClick={handleClearFilters}>
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <div className="hotel-list">
              {visibleHotels.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} onDelete={handleDeleteClick} />
              ))}
            </div>
          )}

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={(page) => {
              setCurrentPage(page);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </section>
      </main>
    </Layout>
  );
}

export default HotelListPage;
