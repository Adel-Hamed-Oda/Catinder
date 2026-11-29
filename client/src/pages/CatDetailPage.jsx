import { ArrowLeft } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import CatCard from '../components/CatCard';
import CatProfileFields from '../components/CatProfileFields';
import Popup from '../components/Popup';
import {
  PERSONALITIES_BY_GENDER,
  createInitialCatForm,
} from '../constants/catOptions';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../i18n/useLanguage';

function CatDetailEditor({ cat }) {
  const { myCat, selectActiveCat, updateCat, deleteCat } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState(() => createInitialCatForm(cat));
  const [imageFile, setImageFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);

  const isActive = myCat?._id === cat._id;

  const closeRemovePopup = useCallback(() => {
    setConfirmRemoveOpen(false);
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => {
      if (name === 'gender') {
        const allowedForGender = PERSONALITIES_BY_GENDER[value] || [];
        const keepVibe = allowedForGender.includes(prev.vibe) ? prev.vibe : '';
        return { ...prev, gender: value, vibe: keepVibe };
      }
      if (name === 'age' || name === 'expenditure') {
        return { ...prev, [name]: Number(value) };
      }
      return { ...prev, [name]: value };
    });
  }

  function handleSelectPhoto(file, previewUrl) {
    setImageFile(file);
    setRemoveImage(false);
    setForm((prev) => ({ ...prev, imageUrl: previewUrl }));
  }

  function handleRemovePhoto() {
    setImageFile(null);
    setRemoveImage(true);
    setForm((prev) => ({ ...prev, imageUrl: '' }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await updateCat(
        cat._id,
        {
          name: form.name.trim(),
          gender: form.gender,
          species: form.species,
          age: Number(form.age),
          domestication: form.domestication,
          vibe: form.vibe,
          lookingFor: form.lookingFor,
          expenditure: Number(form.expenditure),
          bio: form.bio,
        },
        { imageFile, removeImage }
      );
      setImageFile(null);
      setRemoveImage(false);
      setForm(createInitialCatForm(saved));
      toast.success(t('profile.savedToast'));
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.saveCatFailed'));
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmRemove() {
    setConfirmRemoveOpen(false);
    setRemoving(true);
    try {
      const removedName = cat.name;
      await deleteCat(cat._id);
      toast.success(t('profile.removedToast', { name: removedName }));
      navigate('/cats', { replace: true });
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.deleteCatFailed'));
      setRemoving(false);
    }
  }

  return (
    <section className="panel cat-detail-panel">
      <div className="cat-detail-topbar">
        <Link to="/cats" className="btn btn-secondary btn-compact btn-with-icon">
          <ArrowLeft size={17} strokeWidth={2.8} aria-hidden="true" />
          <span>{t('profile.backToRoster')}</span>
        </Link>

        <div className="cat-detail-topbar-actions">
          {!isActive && (
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => selectActiveCat(cat._id)}
            >
              {t('profile.setAsActiveButton')}
            </button>
          )}

          <Popup
            open={confirmRemoveOpen}
            title={t('profile.removePopupTitle', { name: cat.name })}
            message={t('profile.removePopupMessage', { name: cat.name })}
            confirmLabel={t('profile.removeConfirm')}
            cancelLabel={t('profile.removeCancel')}
            onConfirm={handleConfirmRemove}
            onCancel={closeRemovePopup}
          >
            <button
              type="button"
              className="btn btn-danger btn-compact"
              disabled={removing}
              aria-expanded={confirmRemoveOpen}
              onClick={() => setConfirmRemoveOpen((prev) => !prev)}
            >
              {t('profile.removeButton')}
            </button>
          </Popup>
        </div>
      </div>

      <div className="cat-detail-grid">
        <div className="cat-detail-form-col">
          <h1>{t('profile.editTitle', { name: cat.name })}</h1>
          <p className="subtitle">{t('profile.editSubtitle')}</p>

          <form onSubmit={handleSave} className="form-stack">
            <CatProfileFields
              form={form}
              onChange={handleChange}
              onSelectPhoto={handleSelectPhoto}
              onRemovePhoto={handleRemovePhoto}
            />

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving || removing}
            >
              {saving ? t('common.saving') : t('profile.saveButton')}
            </button>
          </form>
        </div>

        <aside className="cat-detail-preview-col">
          <h3 className="preview-title">{t('profile.livePreview')}</h3>
          <CatCard cat={form} />
        </aside>
      </div>
    </section>
  );
}

export default function CatDetailPage() {
  const { catId } = useParams();
  const { myCats } = useAuth();
  const { t } = useLanguage();

  const targetCat = myCats.find((c) => c._id === catId);

  if (!targetCat) {
    return (
      <section className="panel empty-state">
        <p>{t('profile.catNotFound')}</p>
        <Link to="/cats" className="btn btn-primary empty-cta btn-with-icon">
          <ArrowLeft size={17} strokeWidth={2.8} aria-hidden="true" />
          <span>{t('profile.backToRoster')}</span>
        </Link>
      </section>
    );
  }

  return <CatDetailEditor key={targetCat._id} cat={targetCat} />;
}
