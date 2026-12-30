import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../api/hotelApi.js';
import {
  MAX_TITLE_LENGTH,
  validateHotelForm,
  validateImageFile,
} from '../utils/hotelValidation.js';

function HotelForm({
  mode = 'add',
  initialValues = null,
  onSubmit,
  submitLabel,
  isSubmitting = false,
  serverError = '',
}) {
  const isEdit = mode === 'edit';
  const fileInputRef = useRef(null);

  const [values, setValues] = useState({
    title: initialValues?.title ?? '',
    description: initialValues?.description ?? '',
    latitude: initialValues?.latitude !== undefined ? String(initialValues.latitude) : '',
    longitude: initialValues?.longitude !== undefined ? String(initialValues.longitude) : '',
    price: initialValues?.price !== undefined ? String(initialValues.price) : '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [existingImage, setExistingImage] = useState(initialValues?.image ?? '');
  const [objectPreviewUrl, setObjectPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});

  // Sync form fields when switching to another hotel in Edit mode
  useEffect(() => {
    setValues({
      title: initialValues?.title ?? '',
      description: initialValues?.description ?? '',
      latitude: initialValues?.latitude !== undefined ? String(initialValues.latitude) : '',
      longitude: initialValues?.longitude !== undefined ? String(initialValues.longitude) : '',
      price: initialValues?.price !== undefined ? String(initialValues.price) : '',
    });
    setExistingImage(initialValues?.image ?? '');
    setImageFile(null);
    setObjectPreviewUrl('');
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [
    initialValues?.id,
    initialValues?.title,
    initialValues?.description,
    initialValues?.latitude,
    initialValues?.longitude,
    initialValues?.price,
    initialValues?.image,
  ]);

  // Create and clean up browser preview URL whenever a new file is selected
  useEffect(() => {
    if (!imageFile) {
      setObjectPreviewUrl('');
      return undefined;
    }

    const url = URL.createObjectURL(imageFile);
    setObjectPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [imageFile]);

  const previewSrc = objectPreviewUrl || getImageUrl(existingImage);
  const previewAlt = values.title.trim()
    ? `Preview of ${values.title.trim()}`
    : 'Selected hotel image preview';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] ?? null;

    if (!file) {
      setImageFile(null);
      return;
    }

    const fileError = validateImageFile(file);
    if (fileError) {
      setImageFile(null);
      setErrors((prev) => ({ ...prev, image: fileError }));
      // Clear file input so invalid file is not kept selected
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setImageFile(file);
    setErrors((prev) => ({ ...prev, image: '' }));
  };

  const handleRemoveNewImage = () => {
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (isEdit && existingImage) {
      setErrors((prev) => ({ ...prev, image: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = validateHotelForm(values, {
      imageFile,
      existingImage,
      mode,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});

    if (onSubmit) {
      onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        latitude: Number(values.latitude),
        longitude: Number(values.longitude),
        price: Number(values.price),
        imageFile,
        existingImage,
        previewUrl: previewSrc,
      });
    }
  };

  const finalSubmitLabel = submitLabel || (isEdit ? 'Save Changes' : 'Add Hotel');

  return (
    <form className="hotel-form-card" onSubmit={handleSubmit} noValidate>
      <div className="hotel-form-header">
        <h2>{isEdit ? 'Edit Hotel Details' : 'Add New Hotel'}</h2>
        <p>
          {isEdit
            ? 'Update the hotel details below. Uploading a new image is optional.'
            : 'Fill in all required fields below to create a new hotel listing.'}
        </p>
      </div>

      {serverError && (
        <div className="form-alert form-alert-error" role="alert">
          {serverError}
        </div>
      )}

      {/* Image upload with preview */}
      <div className="form-group">
        <label htmlFor="hotel-image" className="form-label">
          Hotel Image{' '}
          {isEdit ? (
            <span className="label-optional">(Optional when keeping current image)</span>
          ) : (
            <span className="label-required" aria-hidden="true">*</span>
          )}
        </label>

        <div className="image-upload-layout">
          <div className="image-preview-box">
            {previewSrc ? (
              <img src={previewSrc} alt={previewAlt} className="image-preview-img" />
            ) : (
              <div className="image-preview-placeholder">
                <span>No image selected</span>
              </div>
            )}
          </div>

          <div className="image-upload-controls">
            <input
              ref={fileInputRef}
              id="hotel-image"
              name="image"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className={`form-file-input ${errors.image ? 'is-invalid' : ''}`}
              onChange={handleImageChange}
              aria-invalid={Boolean(errors.image)}
              aria-describedby={errors.image ? 'hotel-image-error hotel-image-help' : 'hotel-image-help'}
            />
            <p id="hotel-image-help" className="form-help">
              Allowed formats: JPG, PNG, or WEBP. Maximum size: 2 MB.
            </p>
            {imageFile && (
              <div className="selected-file-row">
                <span className="selected-file-name">
                  Selected: {imageFile.name} ({(imageFile.size / 1024).toFixed(1)} KB)
                </span>
                <button
                  type="button"
                  className="btn-link"
                  onClick={handleRemoveNewImage}
                >
                  {isEdit && existingImage ? 'Keep existing image' : 'Remove image'}
                </button>
              </div>
            )}
          </div>
        </div>

        {errors.image && (
          <p id="hotel-image-error" className="form-error" role="alert">
            {errors.image}
          </p>
        )}
      </div>

      {/* Title */}
      <div className="form-group">
        <div className="form-label-row">
          <label htmlFor="hotel-title" className="form-label">
            Title <span className="label-required" aria-hidden="true">*</span>
          </label>
          <span className="char-count">
            {values.title.length} / {MAX_TITLE_LENGTH}
          </span>
        </div>
        <input
          id="hotel-title"
          name="title"
          type="text"
          className={`form-control ${errors.title ? 'is-invalid' : ''}`}
          placeholder="e.g., Grand Harbor Hotel"
          value={values.title}
          onChange={handleChange}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'hotel-title-error' : undefined}
        />
        {errors.title && (
          <p id="hotel-title-error" className="form-error" role="alert">
            {errors.title}
          </p>
        )}
      </div>

      {/* Description */}
      <div className="form-group">
        <label htmlFor="hotel-description" className="form-label">
          Description <span className="label-required" aria-hidden="true">*</span>
        </label>
        <textarea
          id="hotel-description"
          name="description"
          rows="4"
          className={`form-control form-textarea ${errors.description ? 'is-invalid' : ''}`}
          placeholder="Describe the hotel rooms, amenities, and nearby attractions..."
          value={values.description}
          onChange={handleChange}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'hotel-description-error' : undefined}
        />
        {errors.description && (
          <p id="hotel-description-error" className="form-error" role="alert">
            {errors.description}
          </p>
        )}
      </div>

      {/* Coordinates & Price */}
      <div className="form-row-three">
        <div className="form-group">
          <label htmlFor="hotel-latitude" className="form-label">
            Latitude <span className="label-required" aria-hidden="true">*</span>
          </label>
          <input
            id="hotel-latitude"
            name="latitude"
            type="number"
            step="any"
            className={`form-control ${errors.latitude ? 'is-invalid' : ''}`}
            placeholder="-90 to 90"
            value={values.latitude}
            onChange={handleChange}
            aria-invalid={Boolean(errors.latitude)}
            aria-describedby={errors.latitude ? 'hotel-latitude-error' : undefined}
          />
          {errors.latitude && (
            <p id="hotel-latitude-error" className="form-error" role="alert">
              {errors.latitude}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="hotel-longitude" className="form-label">
            Longitude <span className="label-required" aria-hidden="true">*</span>
          </label>
          <input
            id="hotel-longitude"
            name="longitude"
            type="number"
            step="any"
            className={`form-control ${errors.longitude ? 'is-invalid' : ''}`}
            placeholder="-180 to 180"
            value={values.longitude}
            onChange={handleChange}
            aria-invalid={Boolean(errors.longitude)}
            aria-describedby={errors.longitude ? 'hotel-longitude-error' : undefined}
          />
          {errors.longitude && (
            <p id="hotel-longitude-error" className="form-error" role="alert">
              {errors.longitude}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="hotel-price" className="form-label">
            Price ($) <span className="label-required" aria-hidden="true">*</span>
          </label>
          <input
            id="hotel-price"
            name="price"
            type="number"
            step="0.01"
            className={`form-control ${errors.price ? 'is-invalid' : ''}`}
            placeholder="e.g., 150.00"
            value={values.price}
            onChange={handleChange}
            aria-invalid={Boolean(errors.price)}
            aria-describedby={errors.price ? 'hotel-price-error' : undefined}
          />
          {errors.price && (
            <p id="hotel-price-error" className="form-error" role="alert">
              {errors.price}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : finalSubmitLabel}
        </button>
        <Link to="/" className="btn btn-outline-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}

export default HotelForm;
