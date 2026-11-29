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

export default function ProfilePage() {
  const { myCat, saveMyCat } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState(() => createInitialCatForm(myCat));
  const [saving, setSaving] = useState(false);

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

  async function handleWizardCreate({ cat }) {
    setSaving(true);
    try {
      await saveMyCat(cat);
      toast.success(t('profile.createdToast'));
      navigate('/');
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.createCatFailed'));
    } finally {
      setSaving(false);
    }
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    setSaving(true);

    try {
      await saveMyCat({
        ...form,
        age: Number(form.age),
      });
      toast.success(t('profile.savedToast'));
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.saveCatFailed'));
    } finally {
      setSaving(false);
    }
  }

  if (!myCat) {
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
      <h1>{t('profile.editTitle')}</h1>
      <p className="subtitle">{t('profile.editSubtitle')}</p>

      <form onSubmit={handleEditSubmit} className="form-stack">
        <CatProfileFields form={form} onChange={handleChange} />

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? t('common.saving') : t('profile.saveButton')}
        </button>
      </form>

      <div className="preview-section">
        <h3 className="preview-title">{t('profile.livePreview')}</h3>
        <CatCard cat={form} />
      </div>
    </section>
  );
}
