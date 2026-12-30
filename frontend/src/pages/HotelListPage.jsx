import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout.jsx';
import HotelCard from '../components/HotelCard.jsx';
import Pagination from '../components/Pagination.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import SuccessPopup from '../components/SuccessPopup.jsx';
import {
  fetchHotels,
  removeHotel,
  selectHotelsState,
} from '../store/hotelSlice.js';

const ITEMS_PER_PAGE = 5;
const SLIDER_MAX = 500;

function HotelListPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items: hotels, total, loading, error, deletingId } = useSelector(selectHotelsState);

  const searchQuery = searchParams.get('title') || '';
  const appliedMinPrice = searchParams.get('minPrice') || '';
  const appliedMaxPrice = searchParams.get('maxPrice') || '';
  const parsedPage = Number(searchParams.get('page'));
  const currentPage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const [minPriceInput, setMinPriceInput] = useState(appliedMinPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(appliedMaxPrice);
  const [priceOpen, setPriceOpen] = useState(true);
  const [deleteError, setDeleteError] = useState('');
  const [hotelToDelete, setHotelToDelete] = useState(null);
  const [deletedHotelTitle, setDeletedHotelTitle] = useState('');

  // Keep price input boxes synced when navigating back/forward or clearing filters
  useEffect(() => {
    setMinPriceInput(appliedMinPrice);
    setMaxPriceInput(appliedMaxPrice);
  }, [appliedMinPrice, appliedMaxPrice]);

  const sliderValue =
    maxPriceInput === '' || Number.isNaN(Number(maxPriceInput))
      ? SLIDER_MAX
      : Math.min(SLIDER_MAX, Math.max(0, Number(maxPriceInput)));

  const updateParams = useCallback(
    (next) => {
      const params = new URLSearchParams();
      if (next.title) params.set('title', next.title);
      if (next.minPrice !== '') params.set('minPrice', next.minPrice);
      if (next.maxPrice !== '') params.set('maxPrice', next.maxPrice);
      if (next.page && next.page > 1) params.set('page', String(next.page));
      setSearchParams(params);
    },
    [setSearchParams]
  );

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
    setDeleteError('');
    updateParams({
      title: query,
      minPrice: appliedMinPrice,
      maxPrice: appliedMaxPrice,
      page: 1,
    });
  };

  const handleApplyPrice = (e) => {
    e.preventDefault();
    setDeleteError('');
    updateParams({
      title: searchQuery,
      minPrice: minPriceInput.trim(),
      maxPrice: maxPriceInput.trim(),
      page: 1,
    });
  };

  const handleClearFilters = () => {
    setDeleteError('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setSearchParams(new URLSearchParams());
  };

  const handlePageChange = (page) => {
    setDeleteError('');
    updateParams({
      title: searchQuery,
      minPrice: appliedMinPrice,
      maxPrice: appliedMaxPrice,
      page,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteClick = (hotel) => {
    setDeleteError('');
    setHotelToDelete(hotel);
  };

  const handleConfirmDelete = async () => {
    if (!hotelToDelete) return;

    const target = hotelToDelete;
    setDeleteError('');

    try {
      await dispatch(removeHotel(target.id)).unwrap();
      setHotelToDelete(null);
      // Show visible success popup ONLY after the API confirms deletion
      setDeletedHotelTitle(target.title);

      if (hotels.length === 1 && currentPage > 1) {
        updateParams({
          title: searchQuery,
          minPrice: appliedMinPrice,
          maxPrice: appliedMaxPrice,
          page: currentPage - 1,
        });
      } else {
        loadHotels(currentPage);
      }
    } catch (errMessage) {
      setHotelToDelete(null);
      setDeleteError(typeof errMessage === 'string' ? errMessage : 'Failed to delete hotel.');
    }
  };

  const hasActiveFilters =
    searchQuery !== '' || appliedMinPrice !== '' || appliedMaxPrice !== '';

  const pageTitle = searchQuery
    ? `Search: ${searchQuery} | HotelStay`
    : 'Hotels | HotelStay';
  const pageDescription = searchQuery
    ? `Browse hotels matching "${searchQuery}" with prices, descriptions, and interactive map locations.`
    : 'Browse, search by title, filter by price range, and manage hotel listings with interactive map locations.';

  return (
    <Layout searchQuery={searchQuery} onSearchSubmit={handleSearchSubmit}>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
      </Helmet>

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

          {deleteError && (
            <div className="inline-notice is-error" role="alert">
              <span>{deleteError}</span>
              <button
                type="button"
                className="notice-dismiss"
                onClick={() => setDeleteError('')}
                aria-label="Dismiss error message"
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
              onPageChange={handlePageChange}
            />
          )}
        </section>
      </main>

      <ConfirmModal
        isOpen={Boolean(hotelToDelete)}
        title="Delete Hotel?"
        message={
          hotelToDelete
            ? `Are you sure you want to delete "${hotelToDelete.title}"? This will also remove its uploaded image.`
            : ''
        }
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        isBusy={Boolean(hotelToDelete && String(deletingId) === String(hotelToDelete.id))}
        onConfirm={handleConfirmDelete}
        onCancel={() => setHotelToDelete(null)}
      />

      <SuccessPopup
        isOpen={Boolean(deletedHotelTitle)}
        title="Hotel Deleted"
        message={
          deletedHotelTitle
            ? `"${deletedHotelTitle}" has been deleted successfully.`
            : ''
        }
        buttonLabel="OK"
        onClose={() => setDeletedHotelTitle('')}
      />
    </Layout>
  );
}

export default HotelListPage;
