import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout.jsx';
import { getImageUrl } from '../api/hotelApi.js';
import {
  clearSelectedHotel,
  fetchHotelById,
  selectHotelsState,
} from '../store/hotelSlice.js';

function HotelDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedHotel: hotel, detailLoading, detailError } = useSelector(selectHotelsState);

  useEffect(() => {
    dispatch(fetchHotelById(id));
    return () => {
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, id]);

  return (
    <Layout showSearch={false}>
      <section className="page-banner">
        <div className="container">
          <h1 className="page-banner-title">{hotel ? hotel.title : 'Hotel Details'}</h1>
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">&gt;</span>
            <span aria-current="page">{hotel ? hotel.title : 'Details'}</span>
          </nav>
        </div>
      </section>

      <main className="container page-content">
        {detailLoading ? (
          <div className="status-card" role="status" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <p>Loading hotel details...</p>
          </div>
        ) : detailError || !hotel ? (
          <div className="status-card is-error" role="alert">
            <h2>Could not load hotel</h2>
            <p>{detailError || `No hotel matches ID #${id}.`}</p>
            <Link to="/" className="btn btn-outline-primary">
              &larr; Back to Hotels
            </Link>
          </div>
        ) : (
          <article className="detail-preview-card">
            <img
              src={getImageUrl(hotel.image)}
              alt={`Photo of ${hotel.title}`}
              className="detail-preview-image"
            />
            <div className="detail-preview-body">
              <h2>{hotel.title}</h2>
              <p className="detail-preview-price">
                ${Number(hotel.price).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
                <span> / night</span>
              </p>
              <p className="detail-preview-description">{hotel.description}</p>
              <p className="detail-preview-coords">
                Coordinates: {hotel.latitude}, {hotel.longitude}
              </p>
              <p className="detail-preview-note">
                Interactive map marker and &ldquo;Show my location&rdquo; button will be added in Module 9.
              </p>
              <div className="detail-preview-actions">
                <Link to={`/edit/${hotel.id}`} className="btn btn-primary">
                  Edit Hotel
                </Link>
                <Link to="/" className="btn btn-outline-primary">
                  &larr; Back to Hotels
                </Link>
              </div>
            </div>
          </article>
        )}
      </main>
    </Layout>
  );
}

export default HotelDetailPage;
