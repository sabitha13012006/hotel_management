import axios from 'axios';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(
  /\/+$/,
  ''
);

const hotelApi = axios.create({
  baseURL: `${API_BASE_URL}/api/hotels`,
  timeout: 15000,
});

export function getImageUrl(imagePath) {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('blob:') || imagePath.startsWith('data:')) {
    return imagePath;
  }
  const normalized = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${API_BASE_URL}${normalized}`;
}

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err.response?.data) {
    const { message, errors } = err.response.data;
    if (errors && typeof errors === 'object') {
      const firstError = Object.values(errors)[0];
      if (firstError) return firstError;
    }
    if (message) return message;
  }

  if (err.request && !err.response) {
    return 'Unable to connect to the server. Please make sure the backend is running.';
  }

  return err.message || fallback;
}

export default hotelApi;
