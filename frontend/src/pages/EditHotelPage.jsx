import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout.jsx';
import HotelForm from '../components/HotelForm.jsx';
import { selectHotelById, updateHotel } from '../store/hotelSlice.js';
import { fileToDataUrl } from '../utils/fileToDataUrl.js';

function EditHotelPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const hotel = useSelector((state) => selectHotelById(state, id));
  const [error, setError] = useState('');

  const handleEditSubmit = async (formData) => {
    try {
      setError('');
      const image = formData.imageFile
        ? await fileToDataUrl(formData.imageFile)
        : formData.existingImage;

      dispatch(
        updateHotel({
          id: hotel.id,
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
      setError(err.message || 'Failed to update hotel.');
    }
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
          <HotelForm
            mode="edit"
            initialValues={hotel}
            onSubmit={handleEditSubmit}
            serverError={error}
          />
        ) : (
          <div className="placeholder-card">
            <h2>Hotel #{id} not found</h2>
            <p>No hotel in the current list matches this ID.</p>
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
