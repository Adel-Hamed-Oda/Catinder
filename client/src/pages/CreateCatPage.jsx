import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import CatCreationWizard from '../components/CatCreationWizard';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../i18n/useLanguage';

export default function CreateCatPage() {
  const { addCat } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  async function handleWizardCreate({ cat, imageFile }) {
    setSaving(true);
    try {
      const created = await addCat(cat, imageFile);
      toast.success(t('profile.createdToast'));
      navigate(`/cats/${created._id}`, { replace: true });
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.createCatFailed'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <div className="my-cats-header">
        <h1>{t('profile.createTitle')}</h1>
        <Link to="/cats" className="btn btn-secondary btn-compact btn-with-icon">
          <ArrowLeft size={17} strokeWidth={2.8} aria-hidden="true" />
          <span>{t('profile.cancelAddCat')}</span>
        </Link>
      </div>

      <CatCreationWizard
        includeAccountStep={false}
        submitting={saving}
        onComplete={handleWizardCreate}
      />
    </section>
  );
}
