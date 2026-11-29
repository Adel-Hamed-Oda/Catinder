import { ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { resolveImageUrl } from '../api/client';
import { useLanguage } from '../i18n/useLanguage';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const MAX_BYTES = 8 * 1024 * 1024;

export default function CatPhotoPicker({
  imageUrl,
  onSelectFile,
  onRemovePhoto,
  showPreview = false,
}) {
  const { t } = useLanguage();
  const fileInputRef = useRef(null);
  const blobUrlRef = useRef(null);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
      }
    };
  }, []);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      toast.error(t('errors.invalidImageType'));
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error(t('errors.imageTooLarge'));
      return;
    }

    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
    }
    const previewUrl = URL.createObjectURL(file);
    blobUrlRef.current = previewUrl;
    onSelectFile(file, previewUrl);
  }

  function handleRemove() {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    onRemovePhoto();
  }

  const resolvedPreview = resolveImageUrl(imageUrl);

  return (
    <div className="photo-picker">
      <span className="photo-picker-label">{t('fields.photo')}</span>

      {showPreview && resolvedPreview && (
        <div className="photo-picker-preview-wrap">
          <img
            src={resolvedPreview}
            alt={t('card.catAlt')}
            className="photo-picker-preview"
          />
        </div>
      )}

      <div className="photo-picker-actions">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="photo-picker-hidden-input"
          onChange={handleFileChange}
        />

        <button
          type="button"
          className="btn btn-secondary btn-compact btn-with-icon"
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus size={17} strokeWidth={2.4} aria-hidden="true" />
          <span>
            {resolvedPreview ? t('fields.changePhoto') : t('fields.uploadPhoto')}
          </span>
        </button>

        {resolvedPreview && (
          <button
            type="button"
            className="btn btn-danger btn-compact btn-with-icon"
            onClick={handleRemove}
          >
            <Trash2 size={16} strokeWidth={2.4} aria-hidden="true" />
            <span>{t('fields.removePhoto')}</span>
          </button>
        )}
      </div>

      <span className="photo-picker-hint">{t('fields.photoHint')}</span>
    </div>
  );
}
