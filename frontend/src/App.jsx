import { BrowserRouter, Route, Routes } from 'react-router-dom';
import HotelListPage from './pages/HotelListPage.jsx';
import AddHotelPage from './pages/AddHotelPage.jsx';
import EditHotelPage from './pages/EditHotelPage.jsx';
import HotelDetailPage from './pages/HotelDetailPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HotelListPage />} />
        <Route path="/add" element={<AddHotelPage />} />
        <Route path="/edit/:id" element={<EditHotelPage />} />
        <Route path="/hotels/:id" element={<HotelDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
