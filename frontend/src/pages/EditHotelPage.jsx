import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout.jsx';
import HotelForm from '../components/HotelForm.jsx';
import {
  clearSelectedHotel,
  editHotel,
  fetchHotelById,
  selectHotelsState,
} from '../store/hotelSlice.js';

function EditHotelPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedHotel: hotel, detailLoading, detailError, saving } = useSelector(selectHotelsState);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    dispatch(fetchHotelById(id));
    return () => {
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, id]);

  const handleEditSubmit = async (formDataValues) => {
    setServerError('');

    const payload = new FormData();
    payload.append('title', formDataValues.title);
    payload.append('description', formDataValues.description);
    payload.append('latitude', String(formDataValues.latitude));
    payload.append('longitude', String(formDataValues.longitude));
    payload.append('price', String(formDataValues.price));
    // Only attach image if the user picked a new file
    if (formDataValues.imageFile) {
      payload.append('image', formDataValues.imageFile);
    }

    try {
      await dispatch(editHotel({ id, formData: payload })).unwrap();
      navigate('/');
    } catch (errMessage) {
      setServerError(typeof errMessage === 'string' ? errMessage : 'Failed to update hotel.');
    }
  };

  return (
    <Layout showSearch={false}>
      <Helmet>
        <title>{hotel ? `Edit ${hotel.title} | HotelStay` : 'Edit Hotel | HotelStay'}</title>
        <meta
          name="description"
          content={
            hotel
              ? `Update details, price, coordinates, or photo for ${hotel.title}.`
              : 'Edit an existing hotel listing.'
          }
        />
      </Helmet>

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
          <HotelForm
            mode="edit"
            initialValues={hotel}
            onSubmit={handleEditSubmit}
            isSubmitting={saving}
            serverError={serverError}
          />
        )}
      </main>
    </Layout>
  );
}

export default EditHotelPage;
