import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Layout from '../components/Layout.jsx';
import HotelForm from '../components/HotelForm.jsx';
import { addHotel } from '../store/hotelSlice.js';
import { fileToDataUrl } from '../utils/fileToDataUrl.js';

function AddHotelPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const handleAddSubmit = async (formData) => {
    try {
      setError('');
      const image = formData.imageFile
        ? await fileToDataUrl(formData.imageFile)
        : '';

      dispatch(
        addHotel({
          title: formData.title,
          description: formData.description,
          latitude: formData.latitude,
          longitude: formData.longitude,
          price: formData.price,
          image,
        })
      );

      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to add hotel.');
    }
  };

  return (
    <Layout showSearch={false}>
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
        <HotelForm mode="add" onSubmit={handleAddSubmit} serverError={error} />
      </main>
    </Layout>
  );
}

export default AddHotelPage;
