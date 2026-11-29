import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import CatCard from '../components/CatCard';
import CatCreationWizard from '../components/CatCreationWizard';
import CatProfileFields from '../components/CatProfileFields';
import {
  PERSONALITIES_BY_GENDER,
  createInitialCatForm,
} from '../constants/catOptions';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../i18n/useLanguage';

function EditCatForm({ cat, saving, onSave }) {
  const { t } = useLanguage();
  const [form, setForm] = useState(() => createInitialCatForm(cat));

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => {
      if (name === 'gender') {
        const allowedForGender = PERSONALITIES_BY_GENDER[value] || [];
        const keepVibe = allowedForGender.includes(prev.vibe) ? prev.vibe : '';
        return { ...prev, gender: value, vibe: keepVibe };
      }
      if (name === 'age') {
        return { ...prev, age: Number(value) };
      }
      return { ...prev, [name]: value };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await onSave({
      ...form,
      name: form.name.trim(),
      age: Number(form.age),
    });
  }

  return (
    <>
      <h2 className="wizard-step-title">
        {t('profile.editTitle', { name: cat.name })}
      </h2>
      <p className="subtitle">{t('profile.editSubtitle')}</p>

      <form onSubmit={handleSubmit} className="form-stack">
        <CatProfileFields form={form} onChange={handleChange} />

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? t('common.saving') : t('profile.saveButton')}
        </button>
      </form>

      <div className="preview-section">
        <h3 className="preview-title">{t('profile.livePreview')}</h3>
        <CatCard cat={form} />
      </div>
    </>
  );
}

export default function ProfilePage() {
  const { myCats, myCat, selectActiveCat, addCat, updateCat } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [addingNew, setAddingNew] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleWizardCreate({ cat }) {
    const wasFirstCat = myCats.length === 0;
    setSaving(true);
    try {
      await addCat(cat);
      toast.success(t('profile.createdToast'));
      setAddingNew(false);
      if (wasFirstCat) {
        navigate('/');
      }
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.createCatFailed'));
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateActiveCat(catData) {
    if (!myCat) return;
    setSaving(true);
    try {
      await updateCat(myCat._id, catData);
      toast.success(t('profile.savedToast'));
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.saveCatFailed'));
    } finally {
      setSaving(false);
    }
  }

  if (myCats.length === 0) {
    return (
      <section className="panel">
        <h1>{t('profile.createTitle')}</h1>
        <CatCreationWizard
          includeAccountStep={false}
          submitting={saving}
          onComplete={handleWizardCreate}
        />
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="my-cats-header">
        <h1>{t('profile.yourCatsTitle')}</h1>
        {!addingNew ? (
          <button
            type="button"
            className="btn btn-primary btn-compact"
            onClick={() => setAddingNew(true)}
          >
            {t('profile.addNewCatButton')}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-secondary btn-compact"
            onClick={() => setAddingNew(false)}
          >
            {t('profile.cancelAddCat')}
          </button>
        )}
      </div>

      {!addingNew && (
        <div className="my-cats-tabs">
          {myCats.map((cat) => {
            const isActive = myCat?._id === cat._id;
            return (
              <button
                key={cat._id}
                type="button"
                className={`cat-tab-pill${isActive ? ' active' : ''}`}
                onClick={() => selectActiveCat(cat._id)}
              >
                <span>🐱 {cat.name}</span>
                {isActive && (
                  <span className="cat-tab-badge">
                    {t('profile.activeBadge')}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {addingNew ? (
        <CatCreationWizard
          includeAccountStep={false}
          submitting={saving}
          onComplete={handleWizardCreate}
        />
      ) : (
        myCat && (
          <EditCatForm
            key={myCat._id}
            cat={myCat}
            saving={saving}
            onSave={handleUpdateActiveCat}
          />
        )
      )}
    </section>
  );
}
