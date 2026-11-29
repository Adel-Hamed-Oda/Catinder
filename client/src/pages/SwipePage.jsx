import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { apiFetch } from '../api/client';
import CatCard from '../components/CatCard';
import MatchModal from '../components/MatchModal';
import { translateCurrent, useLanguage } from '../i18n/useLanguage';

export default function SwipePage() {
  const { t } = useLanguage();
  const [cats, setCats] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [swiping, setSwiping] = useState(false);
  const [matchedCat, setMatchedCat] = useState(null);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/cats/feed');
      setCats(Array.isArray(data) ? data : []);
      setCurrentIndex(0);
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.loadFeedFailed'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    let active = true;

    apiFetch('/cats/feed')
      .then((data) => {
        if (active) {
          setCats(Array.isArray(data) ? data : []);
          setCurrentIndex(0);
        }
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err.message ? err.message : translateCurrent('errors.loadFeedFailed')
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const currentCat = cats[currentIndex];

  async function handleSwipe(direction) {
    if (!currentCat || swiping) return;
    setSwiping(true);

    try {
      const result = await apiFetch(`/cats/${currentCat._id}/swipe`, {
        method: 'POST',
        body: JSON.stringify({ direction }),
      });

      if (result.matched) {
        setMatchedCat(result.matchedCat || currentCat);
      }
      setCurrentIndex((idx) => idx + 1);
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.swipeFailed'));
    } finally {
      setSwiping(false);
    }
  }

  if (loading) {
    return <p className="empty-state">{t('swipe.loading')}</p>;
  }

  return (
    <section className="swipe-container">
      {currentCat ? (
        <>
          <div key={currentCat._id} className="cat-card-enter">
            <CatCard cat={currentCat} />
          </div>

          <div className="swipe-actions">
            <button
              type="button"
              className="btn btn-hiss"
              disabled={swiping}
              onClick={() => handleSwipe('pass')}
            >
              {t('swipe.hiss')}
            </button>
            <button
              type="button"
              className="btn btn-purr"
              disabled={swiping}
              onClick={() => handleSwipe('like')}
            >
              {t('swipe.purr')}
            </button>
          </div>
        </>
      ) : (
        <div className="empty-state">
          <p className="empty-emoji">📦🐱</p>
          <h2>{t('swipe.emptyTitle')}</h2>
          <p>{t('swipe.emptySubtitle')}</p>
          <button
            type="button"
            className="btn btn-primary empty-cta"
            onClick={loadFeed}
          >
            {t('swipe.refreshButton')}
          </button>
        </div>
      )}

      <MatchModal matchedCat={matchedCat} onClose={() => setMatchedCat(null)} />
    </section>
  );
}
