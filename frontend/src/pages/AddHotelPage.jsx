import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout.jsx';
import HotelForm from '../components/HotelForm.jsx';
import { createHotel, selectHotelsState } from '../store/hotelSlice.js';

function AddHotelPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { saving } = useSelector(selectHotelsState);
  const [serverError, setServerError] = useState('');

  const handleAddSubmit = async (formDataValues) => {
    setServerError('');

    const payload = new FormData();
    payload.append('title', formDataValues.title);
    payload.append('description', formDataValues.description);
    payload.append('latitude', String(formDataValues.latitude));
    payload.append('longitude', String(formDataValues.longitude));
    payload.append('price', String(formDataValues.price));
    if (formDataValues.imageFile) {
      payload.append('image', formDataValues.imageFile);
    }

    try {
      await dispatch(createHotel(payload)).unwrap();
      navigate('/');
    } catch (errMessage) {
      setServerError(typeof errMessage === 'string' ? errMessage : 'Failed to create hotel.');
    }
  };

  return (
    <Layout showSearch={false}>
      <Helmet>
        <title>Add Hotel | HotelStay</title>
        <meta
          name="description"
          content="Add a new hotel listing with image upload, description, coordinates, and nightly price."
        />
      </Helmet>

      <section className="page-banner">
        <div className="container">
          <h1 className="page-banner-title">Add Hotel</h1>
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">&gt;</span>
            <span aria-current="page">Add Hotel</span>
          </nav>
        </div>
      </section>

      <main className="container page-content">
        <HotelForm
          mode="add"
          onSubmit={handleAddSubmit}
          isSubmitting={saving}
          serverError={serverError}
        />
      </main>
    </Layout>
  );
}

export default AddHotelPage;
