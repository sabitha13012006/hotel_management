import { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import HotelForm from '../components/HotelForm.jsx';

function AddHotelPage() {
  const [savedInfo, setSavedInfo] = useState(null);

  const handleAddSubmit = (formData) => {
    setSavedInfo(formData);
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
        {savedInfo && (
          <div className="form-alert form-alert-success" role="status">
            <strong>Validation passed!</strong> &ldquo;{savedInfo.title}&rdquo; (${savedInfo.price.toFixed(2)}) is ready to submit.
            <br />
            <span>Note: Saving to Redux comes in Module 4, and saving to PostgreSQL comes in Module 8.</span>
          </div>
        )}

        <HotelForm mode="add" onSubmit={handleAddSubmit} />
      </main>
    </Layout>
  );
}

export default AddHotelPage;
