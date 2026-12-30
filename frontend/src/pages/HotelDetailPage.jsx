import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Layout from '../components/Layout.jsx';
import { selectHotelById } from '../store/hotelSlice.js';

function HotelDetailPage() {
  const { id } = useParams();
  const hotel = useSelector((state) => selectHotelById(state, id));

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
        {hotel ? (
          <article className="detail-preview-card">
            <img
              src={hotel.image}
              alt={`Photo of ${hotel.title}`}
              className="detail-preview-image"
            />
            <div className="detail-preview-body">
              <h2>{hotel.title}</h2>
              <p className="detail-preview-price">
                ${hotel.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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
        ) : (
          <div className="placeholder-card">
            <h2>Hotel not found</h2>
            <p>No sample hotel matches ID #{id}.</p>
            <Link to="/" className="btn btn-outline-primary">
              &larr; Back to Hotels
            </Link>
          </div>
        )}
      </main>
    </Layout>
  );
}

export default HotelDetailPage;
