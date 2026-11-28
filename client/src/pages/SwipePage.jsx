import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import CatCard from '../components/CatCard';
import MatchModal from '../components/MatchModal';

export default function SwipePage() {
  const [cats, setCats] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [swiping, setSwiping] = useState(false);
  const [matchedCat, setMatchedCat] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    apiFetch('/cats/feed')
      .then((data) => {
        if (active) setCats(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load cat feed.');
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
    setError('');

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
      setError(err.message || 'Could not save swipe.');
    } finally {
      setSwiping(false);
    }
  }

  if (loading) {
    return <p className="empty-state">Herding cats... 🐾</p>;
  }

  return (
    <section className="swipe-container">
      {error && <p className="alert-error">{error}</p>}

      {currentCat ? (
        <>
          <CatCard cat={currentCat} />

          <div className="swipe-actions">
            <button
              type="button"
              className="btn btn-hiss"
              disabled={swiping}
              onClick={() => handleSwipe('pass')}
            >
              ❌ Hiss
            </button>
            <button
              type="button"
              className="btn btn-purr"
              disabled={swiping}
              onClick={() => handleSwipe('like')}
            >
              ❤️ Purr
            </button>
          </div>
        </>
      ) : (
        <div className="empty-state">
          <p className="empty-emoji">📦🐱</p>
          <h2>No more cats in the litter box!</h2>
          <p>Check back once more friends add their cats.</p>
        </div>
      )}

      <MatchModal matchedCat={matchedCat} onClose={() => setMatchedCat(null)} />
    </section>
  );
}
