import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';

function NotFoundPage() {
  return (
    <Layout showSearch={false}>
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
