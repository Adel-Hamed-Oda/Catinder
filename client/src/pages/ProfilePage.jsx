import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import CatCreationWizard from '../components/CatCreationWizard';
import { formatAgeLabel } from '../constants/catOptions';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../i18n/useLanguage';

export default function ProfilePage() {
  const { myCats, myCat, addCat } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [addingNew, setAddingNew] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleWizardCreate({ cat }) {
    const wasFirstCat = myCats.length === 0;
    setSaving(true);
    try {
      const created = await addCat(cat);
      toast.success(t('profile.createdToast'));
      setAddingNew(false);
      if (wasFirstCat) {
        navigate('/');
      } else {
        navigate(`/cats/${created._id}`);
      }
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.createCatFailed'));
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
        <div>
          <h1>{t('profile.yourCatsTitle')}</h1>
          {!addingNew && (
            <p className="subtitle roster-subtitle">
              {t('profile.selectCatPrompt')}
            </p>
          )}
        </div>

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
            className="btn btn-secondary btn-compact btn-with-icon"
            onClick={() => setAddingNew(false)}
          >
            <ArrowLeft size={17} strokeWidth={2.8} aria-hidden="true" />
            <span>{t('profile.cancelAddCat')}</span>
          </button>
        )}
      </div>

      {addingNew ? (
        <CatCreationWizard
          includeAccountStep={false}
          submitting={saving}
          onComplete={handleWizardCreate}
        />
      ) : (
        <div className="cat-roster-list">
          {myCats.map((cat) => {
            const isActive = myCat?._id === cat._id;

            return (
              <button
                key={cat._id}
                type="button"
                className={`cat-roster-row${isActive ? ' is-active' : ''}`}
                onClick={() => navigate(`/cats/${cat._id}`)}
              >
                <div className="cat-roster-main">
                  <span className="cat-roster-name">{cat.name}</span>
                  {isActive && (
                    <span className="cat-tab-badge">
                      {t('profile.activeBadge')}
                    </span>
                  )}
                </div>

                <div className="cat-roster-meta">
                  <span className="trait-pill">
                    {formatAgeLabel(cat.age, t)}
                  </span>
                  <span className="trait-pill">
                    {t(`options.gender.${cat.gender}`)}
                  </span>
                  <ArrowRight
                    size={20}
                    strokeWidth={2.8}
                    className="cat-roster-arrow"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
