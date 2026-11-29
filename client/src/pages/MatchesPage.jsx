import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { apiFetch } from '../api/client';
import CatCard from '../components/CatCard';
import { useAuth } from '../context/useAuth';
import { translateCurrent, useLanguage } from '../i18n/useLanguage';

export default function MatchesPage() {
  const { myCat } = useAuth();
  const { t } = useLanguage();
  const activeCatId = myCat?._id;
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeCatId) return undefined;
    let active = true;

    apiFetch(`/matches?catId=${activeCatId}`)
      .then((data) => {
        if (active) setMatches(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err.message
              ? err.message
              : translateCurrent('errors.loadMatchesFailed')
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeCatId]);

  if (loading) {
    return <p className="empty-state">{t('matches.loading')}</p>;
  }

  return (
    <section className="panel">
      <h1>
        {myCat
          ? t('matches.titleForCat', { name: myCat.name })
          : t('matches.title')}
      </h1>

      {matches.length === 0 ? (
        <div className="matches-empty">
          <p className="subtitle">{t('matches.emptySubtitle')}</p>
          <Link to="/" className="btn btn-primary">
            {t('matches.startSwiping')}
          </Link>
        </div>
      ) : (
        <div className="matches-stack">
          {matches.map((item) => {
            const cat = item.cat || item;
            const dateLabel = item.matchedAt
              ? new Date(item.matchedAt).toLocaleDateString()
              : null;

            return (
              <div key={item._id || cat._id} className="match-item">
                <div className="match-banner">
                  <span>
                    {cat.owner?.username
                      ? t('matches.matchedWithOwner', {
                          username: cat.owner.username,
                        })
                      : t('matches.matchedWithCat', { name: cat.name })}
                  </span>
                  {dateLabel && <span className="match-date">{dateLabel}</span>}
                </div>
                <CatCard cat={cat} />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
