const express = require('express');
const {
  getHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
} = require('../controllers/hotelController');
const { uploadHotelImage } = require('../middleware/upload');

const router = express.Router();

router.get('/', getHotels);
router.get('/:id', getHotelById);
router.post('/', uploadHotelImage, createHotel);
router.put('/:id', uploadHotelImage, updateHotel);
router.delete('/:id', deleteHotel);

module.exports = router;
