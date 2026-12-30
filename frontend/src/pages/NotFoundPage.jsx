import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Layout from '../components/Layout.jsx';

function NotFoundPage() {
  return (
    <Layout showSearch={false}>
      <Helmet>
        <title>Page Not Found | HotelStay</title>
        <meta name="description" content="The requested page could not be found on HotelStay." />
      </Helmet>

      <main className="container page-content">
        <div className="placeholder-card">
          <h1>Page not found</h1>
          <p>The page you are looking for does not exist.</p>
          <Link to="/" className="btn btn-primary">
            Back to Hotels
          </Link>
        </div>
      </main>
    </Layout>
  );
}

export default NotFoundPage;
