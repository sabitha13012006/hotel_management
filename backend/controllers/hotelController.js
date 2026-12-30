const { pool } = require('../config/db');
const {
  parsePositiveId,
  validateHotelPayload,
  validateListQuery,
} = require('../middleware/validateHotel');
const { removeUploadedFile } = require('../middleware/upload');

function formatHotel(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    image: row.image,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    price: Number(row.price),
    created_at: row.created_at,
  };
}

// GET /api/hotels?title=&minPrice=&maxPrice=&offset=0&limit=5
async function getHotels(req, res, next) {
  try {
    const { isValid, errors, filters } = validateListQuery(req.query);
    if (!isValid) {
      return res.status(400).json({
        message: 'Invalid query parameters.',
        errors,
      });
    }

    const conditions = [];
    const values = [];

    if (filters.title) {
      values.push(`%${filters.title}%`);
      conditions.push(`title ILIKE $${values.length}`);
    }

    if (filters.minPrice !== null) {
      values.push(filters.minPrice);
      conditions.push(`price >= $${values.length}`);
    }

    if (filters.maxPrice !== null) {
      values.push(filters.maxPrice);
      conditions.push(`price <= $${values.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countQuery = `SELECT COUNT(*)::int AS total FROM hotels ${whereClause}`;
    const countResult = await pool.query(countQuery, values);
    const total = countResult.rows[0].total;

    const limitParam = `$${values.length + 1}`;
    const offsetParam = `$${values.length + 2}`;
    const dataQuery = `
      SELECT id, title, description, image, latitude, longitude, price, created_at
      FROM hotels
      ${whereClause}
      ORDER BY created_at DESC, id DESC
      LIMIT ${limitParam} OFFSET ${offsetParam}
    `;
    const dataResult = await pool.query(dataQuery, [...values, filters.limit, filters.offset]);

    return res.status(200).json({
      data: dataResult.rows.map(formatHotel),
      total,
      offset: filters.offset,
      limit: filters.limit,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/hotels/:id
async function getHotelById(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Invalid hotel ID. Must be a positive integer.' });
    }

    const result = await pool.query(
      `SELECT id, title, description, image, latitude, longitude, price, created_at
       FROM hotels
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Hotel not found.' });
    }

    return res.status(200).json({ data: formatHotel(result.rows[0]) });
  } catch (err) {
    return next(err);
  }
}

// POST /api/hotels
async function createHotel(req, res, next) {
  const uploadedImagePath = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const { isValid, errors, data } = validateHotelPayload(req.body, {
      requireImage: true,
      uploadedImagePath,
    });

    if (!isValid) {
      // Remove uploaded image if field validation fails
      removeUploadedFile(uploadedImagePath);
      return res.status(400).json({
        message: 'Validation failed.',
        errors,
      });
    }

    const result = await pool.query(
      `INSERT INTO hotels (title, description, image, latitude, longitude, price)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, title, description, image, latitude, longitude, price, created_at`,
      [data.title, data.description, data.image, data.latitude, data.longitude, data.price]
    );

    return res.status(201).json({
      message: 'Hotel created successfully.',
      data: formatHotel(result.rows[0]),
    });
  } catch (err) {
    // Remove uploaded image if database insert fails
    removeUploadedFile(uploadedImagePath);
    return next(err);
  }
}

// PUT /api/hotels/:id
async function updateHotel(req, res, next) {
  const uploadedImagePath = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      removeUploadedFile(uploadedImagePath);
      return res.status(400).json({ message: 'Invalid hotel ID. Must be a positive integer.' });
    }

    const existingResult = await pool.query(
      'SELECT id, image FROM hotels WHERE id = $1',
      [id]
    );

    if (existingResult.rows.length === 0) {
      removeUploadedFile(uploadedImagePath);
      return res.status(404).json({ message: 'Hotel not found.' });
    }

    const oldImagePath = existingResult.rows[0].image;

    const { isValid, errors, data } = validateHotelPayload(req.body, {
      requireImage: false,
      uploadedImagePath,
    });

    if (!isValid) {
      removeUploadedFile(uploadedImagePath);
      return res.status(400).json({
        message: 'Validation failed.',
        errors,
      });
    }

    // Keep the old image if no new image was uploaded
    const imageToSave = data.image || oldImagePath;

    const result = await pool.query(
      `UPDATE hotels
       SET title = $1, description = $2, image = $3, latitude = $4, longitude = $5, price = $6
       WHERE id = $7
       RETURNING id, title, description, image, latitude, longitude, price, created_at`,
      [data.title, data.description, imageToSave, data.latitude, data.longitude, data.price, id]
    );

    // Only delete the old file AFTER the database update succeeds
    if (uploadedImagePath && oldImagePath && oldImagePath !== uploadedImagePath) {
      removeUploadedFile(oldImagePath);
    }

    return res.status(200).json({
      message: 'Hotel updated successfully.',
      data: formatHotel(result.rows[0]),
    });
  } catch (err) {
    removeUploadedFile(uploadedImagePath);
    return next(err);
  }
}

// DELETE /api/hotels/:id
async function deleteHotel(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Invalid hotel ID. Must be a positive integer.' });
    }

    const result = await pool.query(
      'DELETE FROM hotels WHERE id = $1 RETURNING id, title, image',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Hotel not found.' });
    }

    // Remove associated image file after deleting the database record
    removeUploadedFile(result.rows[0].image);

    return res.status(200).json({
      message: 'Hotel deleted successfully.',
      data: result.rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
};
