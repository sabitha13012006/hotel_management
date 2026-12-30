import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout.jsx';
import HotelMap from '../components/HotelMap.jsx';
import { getImageUrl } from '../api/hotelApi.js';
import { calculateDistanceKm, formatDistance } from '../utils/distance.js';
import {
  clearSelectedHotel,
  fetchHotelById,
  selectHotelsState,
} from '../store/hotelSlice.js';

function HotelDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedHotel: hotel, detailLoading, detailError } = useSelector(selectHotelsState);

  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    setUserLocation(null);
    setLocationError('');
    setLocating(false);
    dispatch(fetchHotelById(id));
    return () => {
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, id]);

  const handleShowMyLocation = () => {
    setLocationError('');

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError('Location permission was denied. You can still view the hotel location on the map.');
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setLocationError('Your location could not be determined right now.');
        } else if (err.code === err.TIMEOUT) {
          setLocationError('Location request timed out. Please try again.');
        } else {
          setLocationError('Unable to retrieve your location.');
        }
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const distanceText =
    hotel && userLocation
      ? formatDistance(
          calculateDistanceKm(
            userLocation.latitude,
            userLocation.longitude,
            Number(hotel.latitude),
            Number(hotel.longitude)
          )
        )
      : null;

  const pageTitle = hotel ? `${hotel.title} | HotelStay` : 'Hotel Details | HotelStay';
  const pageDescription = hotel
    ? hotel.description.slice(0, 155)
    : 'View full hotel details, price, description, and interactive map location.';

  return (
    <Layout showSearch={false}>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
      </Helmet>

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
          <div className="detail-stack">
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

            <section className="detail-map-card" aria-label="Hotel location map">
              <div className="detail-map-header">
                <div>
                  <h2>Location Map</h2>
                  <p className="detail-map-subtitle">
                    Pinned at {hotel.latitude}, {hotel.longitude}
                  </p>
                </div>

                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={handleShowMyLocation}
                  disabled={locating}
                >
                  {locating ? 'Locating...' : 'Show my location'}
                </button>
              </div>

              {distanceText && (
                <div className="inline-notice is-success" role="status">
                  <span>
                    You are approximately <strong>{distanceText}</strong> away from {hotel.title}.
                  </span>
                </div>
              )}

              {locationError && (
                <div className="inline-notice is-error" role="alert">
                  <span>{locationError}</span>
                </div>
              )}

              <HotelMap
                title={hotel.title}
                price={hotel.price}
                latitude={hotel.latitude}
                longitude={hotel.longitude}
                userLocation={userLocation}
              />
            </section>
          </div>
        )}
      </main>
    </Layout>
  );
}

export default HotelDetailPage;
