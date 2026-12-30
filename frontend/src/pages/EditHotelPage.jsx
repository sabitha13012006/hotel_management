import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import sampleHotels from '../data/sampleHotels.js';

function EditHotelPage() {
  const { id } = useParams();
  const hotel = sampleHotels.find((item) => String(item.id) === String(id));

  return (
    <Layout showSearch={false}>
      <section className="page-banner">
        <div className="container">
          <h1 className="page-banner-title">Edit Hotel</h1>
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">&gt;</span>
            <span aria-current="page">Edit Hotel #{id}</span>
          </nav>
        </div>
      </section>

      <main className="container page-content">
        <div className="placeholder-card">
          <h2>{hotel ? `Edit: ${hotel.title}` : `Hotel #${id} not found`}</h2>
          <p>
            {hotel
              ? 'The pre-filled reusable HotelForm component for editing will be built in Module 3.'
              : 'No sample hotel matches this ID.'}
          </p>
          <Link to="/" className="btn btn-outline-primary">
            &larr; Back to Hotels
          </Link>
        </div>
      </main>
    </Layout>
  );
}

export default EditHotelPage;
