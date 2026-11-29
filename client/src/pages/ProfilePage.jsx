import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { formatAgeLabel } from '../constants/catOptions';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../i18n/useLanguage';

export default function ProfilePage() {
  const { myCats, myCat } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <section className="panel">
      <div className="my-cats-header">
        <div>
          <h1>{t('profile.yourCatsTitle')}</h1>
          <p className="subtitle roster-subtitle">
            {myCats.length > 0
              ? t('profile.selectCatPrompt')
              : t('profile.emptyRoster')}
          </p>
        </div>

        <Link to="/cats/new" className="btn btn-primary btn-compact">
          {t('profile.addNewCatButton')}
        </Link>
      </div>

      {myCats.length > 0 && (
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
