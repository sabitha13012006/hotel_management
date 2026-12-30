const MAX_TITLE_LENGTH = 255;
const MAX_IMAGE_PATH_LENGTH = 500;

function parsePositiveId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    return null;
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function validateHotelPayload(body = {}, { requireImage = true, uploadedImagePath = null } = {}) {
  const errors = {};

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const rawImage =
    uploadedImagePath !== null
      ? uploadedImagePath
      : typeof body.image === 'string'
        ? body.image.trim()
        : '';

  const latRaw = body.latitude === undefined || body.latitude === null ? '' : String(body.latitude).trim();
  const lngRaw = body.longitude === undefined || body.longitude === null ? '' : String(body.longitude).trim();
  const priceRaw = body.price === undefined || body.price === null ? '' : String(body.price).trim();

  // Title
  if (!title) {
    errors.title = 'Title is required.';
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`;
  }

  // Description
  if (!description) {
    errors.description = 'Description is required.';
  }

  // Image path (required on create; optional on update to keep existing image)
  if (!rawImage) {
    if (requireImage) {
      errors.image = 'Image is required.';
    }
  } else if (rawImage.length > MAX_IMAGE_PATH_LENGTH) {
    errors.image = `Image path must be ${MAX_IMAGE_PATH_LENGTH} characters or fewer.`;
  }

  // Latitude (-90 to 90)
  let latitude;
  if (!latRaw) {
    errors.latitude = 'Latitude is required.';
  } else {
    latitude = Number(latRaw);
    if (Number.isNaN(latitude) || !Number.isFinite(latitude)) {
      errors.latitude = 'Latitude must be a valid number.';
    } else if (latitude < -90 || latitude > 90) {
      errors.latitude = 'Latitude must be between -90 and 90.';
    }
  }

  // Longitude (-180 to 180)
  let longitude;
  if (!lngRaw) {
    errors.longitude = 'Longitude is required.';
  } else {
    longitude = Number(lngRaw);
    if (Number.isNaN(longitude) || !Number.isFinite(longitude)) {
      errors.longitude = 'Longitude must be a valid number.';
    } else if (longitude < -180 || longitude > 180) {
      errors.longitude = 'Longitude must be between -180 and 180.';
    }
  }

  // Price (> 0)
  let price;
  if (!priceRaw) {
    errors.price = 'Price is required.';
  } else {
    price = Number(priceRaw);
    if (Number.isNaN(price) || !Number.isFinite(price)) {
      errors.price = 'Price must be a valid number.';
    } else if (price <= 0) {
      errors.price = 'Price must be greater than 0.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      title,
      description,
      image: rawImage || null,
      latitude,
      longitude,
      price,
    },
  };
}

function validateListQuery(query = {}) {
  const errors = {};

  const title = typeof query.title === 'string' ? query.title.trim() : '';

  let minPrice = null;
  if (query.minPrice !== undefined && String(query.minPrice).trim() !== '') {
    minPrice = Number(query.minPrice);
    if (Number.isNaN(minPrice) || !Number.isFinite(minPrice) || minPrice < 0) {
      errors.minPrice = 'minPrice must be a non-negative number.';
    }
  }

  let maxPrice = null;
  if (query.maxPrice !== undefined && String(query.maxPrice).trim() !== '') {
    maxPrice = Number(query.maxPrice);
    if (Number.isNaN(maxPrice) || !Number.isFinite(maxPrice) || maxPrice < 0) {
      errors.maxPrice = 'maxPrice must be a non-negative number.';
    }
  }

  if (
    minPrice !== null &&
    maxPrice !== null &&
    !errors.minPrice &&
    !errors.maxPrice &&
    minPrice > maxPrice
  ) {
    errors.maxPrice = 'maxPrice must be greater than or equal to minPrice.';
  }

  let offset = 0;
  if (query.offset !== undefined && String(query.offset).trim() !== '') {
    if (!/^\d+$/.test(String(query.offset).trim())) {
      errors.offset = 'offset must be a non-negative integer.';
    } else {
      offset = Number(query.offset);
    }
  }

  let limit = 5;
  if (query.limit !== undefined && String(query.limit).trim() !== '') {
    if (!/^\d+$/.test(String(query.limit).trim())) {
      errors.limit = 'limit must be a positive integer between 1 and 100.';
    } else {
      limit = Number(query.limit);
      if (limit < 1 || limit > 100) {
        errors.limit = 'limit must be between 1 and 100.';
      }
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    filters: {
      title,
      minPrice,
      maxPrice,
      offset,
      limit,
    },
  };
}

module.exports = {
  parsePositiveId,
  validateHotelPayload,
  validateListQuery,
};
