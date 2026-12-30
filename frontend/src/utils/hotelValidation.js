export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
export const MAX_TITLE_LENGTH = 255;

export function getFileExtension(fileName = '') {
  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex === -1) return '';
  return fileName.slice(dotIndex).toLowerCase();
}

export function validateImageFile(file) {
  if (!file) return '';

  const ext = getFileExtension(file.name);
  const validType = ALLOWED_IMAGE_TYPES.includes(file.type);
  const validExt = ALLOWED_IMAGE_EXTENSIONS.includes(ext);

  if (!validType || !validExt) {
    return 'Image must be a JPG, PNG, or WEBP file.';
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image must be 2 MB or smaller.';
  }

  return '';
}

export function validateHotelForm(values, { imageFile = null, existingImage = '', mode = 'add' } = {}) {
  const errors = {};

  const title = (values.title ?? '').trim();
  const description = (values.description ?? '').trim();
  const latRaw = String(values.latitude ?? '').trim();
  const lngRaw = String(values.longitude ?? '').trim();
  const priceRaw = String(values.price ?? '').trim();

  // Image validation (required in add mode; optional in edit mode when existing image is present)
  if (imageFile) {
    const fileError = validateImageFile(imageFile);
    if (fileError) {
      errors.image = fileError;
    }
  } else if (mode === 'add' || !existingImage) {
    errors.image = 'Hotel image is required.';
  }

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

  // Latitude (-90 to 90)
  if (!latRaw) {
    errors.latitude = 'Latitude is required.';
  } else {
    const lat = Number(latRaw);
    if (Number.isNaN(lat) || !Number.isFinite(lat)) {
      errors.latitude = 'Latitude must be a valid number.';
    } else if (lat < -90 || lat > 90) {
      errors.latitude = 'Latitude must be between -90 and 90.';
    }
  }

  // Longitude (-180 to 180)
  if (!lngRaw) {
    errors.longitude = 'Longitude is required.';
  } else {
    const lng = Number(lngRaw);
    if (Number.isNaN(lng) || !Number.isFinite(lng)) {
      errors.longitude = 'Longitude must be a valid number.';
    } else if (lng < -180 || lng > 180) {
      errors.longitude = 'Longitude must be between -180 and 180.';
    }
  }

  // Price (> 0)
  if (!priceRaw) {
    errors.price = 'Price is required.';
  } else {
    const price = Number(priceRaw);
    if (Number.isNaN(price) || !Number.isFinite(price)) {
      errors.price = 'Price must be a valid number.';
    } else if (price <= 0) {
      errors.price = 'Price must be greater than 0.';
    }
  }

  return errors;
}
