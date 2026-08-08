import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useComplaints } from '../context/ComplaintsContext';

const CATEGORIES = [
  { name: 'Pothole', icon: 'engineering' },
  { name: 'Garbage', icon: 'delete' },
  { name: 'Streetlight', icon: 'lightbulb' },
  { name: 'Water Leak', icon: 'water_drop' },
  { name: 'Sewage', icon: 'sanitation' },
  { name: 'Illegal Dumping', icon: 'warning' },
  { name: 'Other', icon: 'more_horiz' },
];

const categoryMap = {
  'Pothole': 'pothole',
  'Garbage': 'garbage',
  'Streetlight': 'streetlight',
  'Water Leak': 'water_leak',
  'Sewage': 'sewage',
  'Illegal Dumping': 'illegal_dumping',
  'Other': 'other',
};

export default function NewComplaint() {
  const { createComplaint } = useComplaints();
  const navigate = useNavigate();

  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const [coords, setCoords] = useState(null);
  const [locationStatus, setLocationStatus] = useState('idle'); // idle | locating | success | failed
  const [locationError, setLocationError] = useState('');
  const [manualAddress, setManualAddress] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPhotoFile(null);
      setPhotoPreview(null);
      return;
    }

    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  const handleUseLocation = () => {
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!window.isSecureContext && !isLocalhost) {
      setLocationError('GPS location permission requires a secure connection (HTTPS). Please enter street address manually below.');
      setLocationStatus('failed');
      return;
    }

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser. Please enter street address manually below.');
      setLocationStatus('failed');
      return;
    }

    setLocationStatus('locating');
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationStatus('success');
        setLocationError('');
      },
      (error) => {
        let msg = 'Unable to retrieve your current location.';
        if (error.code === error.PERMISSION_DENIED) {
          msg = 'Location permission was denied. You can enter the location address manually below.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          msg = 'Location information is unavailable. Please enter the address manually below.';
        } else if (error.code === error.TIMEOUT) {
          msg = 'Location request timed out. Please try again or enter the address manually below.';
        }
        setLocationError(msg);
        setLocationStatus('failed');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const validate = () => {
    const errors = {};
    if (!category) {
      errors.category = 'Please select an issue category.';
    }
    const cleanDesc = description.trim();
    if (!cleanDesc) {
      errors.description = 'Issue description is required and cannot be empty.';
    } else if (cleanDesc.length < 5) {
      errors.description = 'Please provide a more detailed description (at least 5 characters).';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      
      const backendCategory = categoryMap[category] || 'other';
      formData.append('category', backendCategory);
      formData.append('description', description.trim());

      const locationText =
        locationStatus === 'success' && coords
          ? `Coordinates: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`
          : manualAddress.trim() || 'an unspecified location';
      const title = `${category} reported near ${locationText}`;
      formData.append('title', title);

      if (photoFile) {
        formData.append('image', photoFile);
      }

      if (locationStatus === 'success' && coords) {
        formData.append('location_lat', coords.lat.toString());
        formData.append('location_lng', coords.lng.toString());
        formData.append('location_address', locationText);
      } else if (manualAddress.trim()) {
        formData.append('location_address', manualAddress.trim());
      }

      await createComplaint(formData);
      navigate('/complaints/my');
    } catch (err) {
      setFormError(
        err?.response?.data?.error?.message ||
          err?.message ||
          'Unable to submit report. Please check your inputs and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-margin-mobile md:px-margin-desktop py-12">
      <div className="glass-card rounded-[32px] p-8 md:p-12 border border-outline-variant/40 shadow-xl">
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-outline-variant/30">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20">
            <span className="material-symbols-outlined text-[32px]">photo_camera</span>
          </div>
          <div>
            <h1 className="font-display-md text-headline-lg font-bold text-primary">
              Report an Issue
            </h1>
            <p className="font-body-sm text-on-surface-variant">
              Submit details or photo to immediately notify local authorities.
            </p>
          </div>
        </div>

        {formError && (
          <div className="mb-6 rounded-2xl bg-error-container text-on-error-container p-4 font-body-sm text-sm border border-error/20 flex items-center gap-3">
            <span className="material-symbols-outlined text-error text-xl">error</span>
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8" noValidate>
          {/* Category Selection Grid */}
          <div>
            <label className="block font-label-bold text-on-surface text-sm mb-3">
              Select Category <span className="text-error">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CATEGORIES.map((cat) => {
                const selected = category === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => {
                      setCategory(cat.name);
                      setFieldErrors((prev) => ({ ...prev, category: undefined }));
                    }}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all text-center gap-2 ${
                      selected
                        ? 'bg-primary text-on-primary border-primary shadow-md scale-[1.02]'
                        : 'bg-surface-container-lowest text-on-surface border-outline-variant/60 hover:bg-surface-container-low'
                    }`}
                  >
                    <span className="material-symbols-outlined text-2xl">{cat.icon}</span>
                    <span className="font-label-bold text-xs">{cat.name}</span>
                  </button>
                );
              })}
            </div>
            {fieldErrors.category && (
              <p className="mt-2 text-error text-xs font-body-sm">{fieldErrors.category}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block font-label-bold text-on-surface text-sm mb-2">
              Issue Description <span className="text-error">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setFieldErrors((prev) => ({ ...prev, description: undefined }));
              }}
              className="w-full font-body-md text-on-surface bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder:text-on-surface-variant/40 transition-all"
              placeholder="Describe what happened, exact landmarks, or any safety hazards..."
            />
            {fieldErrors.description && (
              <p className="mt-2 text-error text-xs font-body-sm">{fieldErrors.description}</p>
            )}
          </div>

          {/* Photo Upload Area */}
          <div>
            <label className="block font-label-bold text-on-surface text-sm mb-2">
              Photo Proof (Optional)
            </label>
            {!photoPreview ? (
              <label
                htmlFor="photo"
                className="flex flex-col items-center justify-center cursor-pointer rounded-2xl border-2 border-dashed border-outline-variant/60 bg-surface-container-low/50 p-8 text-center hover:border-primary hover:bg-surface-container-low transition-all"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-2xl">add_a_photo</span>
                </div>
                <p className="font-label-bold text-sm text-primary">
                  Click to upload or drag photo here
                </p>
                <p className="font-body-sm text-xs text-on-surface-variant mt-1">
                  JPG, PNG, or WEBP images up to 10MB
                </p>
                <input
                  id="photo"
                  name="photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="relative rounded-2xl overflow-hidden border border-outline-variant/60">
                <img
                  src={photoPreview}
                  alt="Selected preview"
                  className="w-full max-h-72 object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="absolute top-3 right-3 bg-primary/80 hover:bg-primary text-white p-2 rounded-full backdrop-blur-md transition-all shadow-lg"
                  aria-label="Remove photo"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
            )}
          </div>

          {/* Location Capture */}
          <div className="p-6 rounded-2xl bg-surface-container-low/70 border border-outline-variant/30">
            <div className="mb-3">
              <label className="block font-label-bold text-on-surface text-sm">
                Location Verification
              </label>
              <p className="font-body-xs text-xs text-on-surface-variant mt-1">
                Enable GPS to pinpoint issue coordinates on city maps, or enter street address manually below.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <Button
                type="button"
                variant="outline"
                size="md"
                isLoading={locationStatus === 'locating'}
                onClick={handleUseLocation}
                icon={<span className="material-symbols-outlined text-xl">my_location</span>}
              >
                Use My GPS Location
              </Button>

              {locationStatus === 'success' && coords && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-label-bold">
                  <span className="material-symbols-outlined text-sm">location_on</span>
                  Captured: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
                </div>
              )}
            </div>

            {locationStatus === 'failed' && (
              <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                <p className="font-body-sm text-xs text-amber-700 dark:text-amber-300">
                  {locationError || 'GPS unavailable. Please enter manual address below.'}
                </p>
              </div>
            )}

            <div className="mt-4">
              <label className="block font-label-bold text-on-surface text-xs mb-1">
                Street Address / Landmark (Optional Manual Fallback)
              </label>
              <Input
                name="manualAddress"
                type="text"
                icon="map"
                placeholder="Street address or nearest landmark"
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            disabled={isSubmitting || !category || !description.trim()}
            className="w-full py-4 text-base rounded-2xl shadow-xl hover:shadow-primary/30"
          >
            Submit Civic Report
          </Button>
        </form>
      </div>
    </div>
  );
}