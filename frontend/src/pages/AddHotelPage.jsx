import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';

function AddHotelPage() {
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
        <div className="placeholder-card">
          <h2>Add Hotel Form</h2>
          <p>The reusable Add/Edit HotelForm component will be built in Module 3.</p>
          <Link to="/" className="btn btn-outline-primary">
            &larr; Back to Hotels
          </Link>
        </div>
      </main>
    </Layout>
  );
}

export default AddHotelPage;
