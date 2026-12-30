import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import HotelForm from '../components/HotelForm.jsx';
import sampleHotels from '../data/sampleHotels.js';

function EditHotelPage() {
  const { id } = useParams();
  const hotel = sampleHotels.find((item) => String(item.id) === String(id));
  const [savedInfo, setSavedInfo] = useState(null);

  const handleEditSubmit = (formData) => {
    setSavedInfo(formData);
  };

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
        {hotel ? (
          <>
            {savedInfo && (
              <div className="form-alert form-alert-success" role="status">
                <strong>Validation passed!</strong> Changes for &ldquo;{savedInfo.title}&rdquo; (${savedInfo.price.toFixed(2)}) are ready to save
                {savedInfo.imageFile ? ' with a new image.' : ' keeping the existing image.'}
                <br />
                <span>Note: Updating Redux state comes in Module 4, and updating PostgreSQL comes in Module 8.</span>
              </div>
            )}

            <HotelForm
              mode="edit"
              initialValues={hotel}
              onSubmit={handleEditSubmit}
            />
          </>
        ) : (
          <div className="placeholder-card">
            <h2>Hotel #{id} not found</h2>
            <p>No sample hotel matches this ID.</p>
            <Link to="/" className="btn btn-outline-primary">
              &larr; Back to Hotels
            </Link>
          </div>
        )}
      </main>
    </Layout>
  );
}

export default EditHotelPage;
