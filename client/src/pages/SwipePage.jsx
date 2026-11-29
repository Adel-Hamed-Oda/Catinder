import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { apiFetch } from '../api/client';
import CatCard from '../components/CatCard';
import MatchModal from '../components/MatchModal';
import { useAuth } from '../context/useAuth';
import { translateCurrent, useLanguage } from '../i18n/useLanguage';

const SWIPE_THRESHOLD = 95;
const EXIT_DURATION_MS = 240;

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export default function SwipePage() {
  const { myCat } = useAuth();
  const { t } = useLanguage();
  const activeCatId = myCat?._id;
  const [cats, setCats] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [swiping, setSwiping] = useState(false);
  const [matchedCat, setMatchedCat] = useState(null);

  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [exitDirection, setExitDirection] = useState(null);
  const dragStartRef = useRef(null);

  const loadFeed = useCallback(async () => {
    if (!activeCatId) return;
    setLoading(true);
    try {
      const data = await apiFetch(`/cats/feed?catId=${activeCatId}`);
      setCats(Array.isArray(data) ? data : []);
      setCurrentIndex(0);
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.loadFeedFailed'));
    } finally {
      setLoading(false);
    }
  }, [activeCatId, t]);

  useEffect(() => {
    if (!activeCatId) return undefined;
    let active = true;

    apiFetch(`/cats/feed?catId=${activeCatId}`)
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
  }, [activeCatId]);

  const currentCat = cats[currentIndex];

  async function handleSwipe(direction) {
    if (!currentCat || !activeCatId || swiping || exitDirection) return;
    setSwiping(true);
    setExitDirection(direction === 'like' ? 'right' : 'left');

    try {
      const [result] = await Promise.all([
        apiFetch(`/cats/${currentCat._id}/swipe`, {
          method: 'POST',
          body: JSON.stringify({ direction, fromCatId: activeCatId }),
        }),
        wait(EXIT_DURATION_MS),
      ]);

      if (result.matched) {
        setMatchedCat(result.matchedCat || currentCat);
      }
      setDragOffset({ x: 0, y: 0 });
      setExitDirection(null);
      setCurrentIndex((idx) => idx + 1);
    } catch (err) {
      setDragOffset({ x: 0, y: 0 });
      setExitDirection(null);
      toast.error(err.message ? err.message : t('errors.swipeFailed'));
    } finally {
      setSwiping(false);
    }
  }

  function handlePointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!currentCat || swiping || exitDirection) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
    };
    setIsDragging(true);
  }

  function handlePointerMove(e) {
    if (!dragStartRef.current || dragStartRef.current.pointerId !== e.pointerId) {
      return;
    }

    const dx = e.clientX - dragStartRef.current.startX;
    const dy = (e.clientY - dragStartRef.current.startY) * 0.15;
    setDragOffset({ x: dx, y: dy });
  }

  function finishDrag(e) {
    if (!dragStartRef.current || dragStartRef.current.pointerId !== e.pointerId) {
      return;
    }

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const finalX = dragOffset.x;
    dragStartRef.current = null;
    setIsDragging(false);

    if (finalX >= SWIPE_THRESHOLD) {
      handleSwipe('like');
    } else if (finalX <= -SWIPE_THRESHOLD) {
      handleSwipe('pass');
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  }

  if (loading) {
    return <p className="empty-state swipe-stage-expand">{t('swipe.loading')}</p>;
  }

  let cardTransform = `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${dragOffset.x * 0.055}deg)`;
  let cardOpacity = 1;
  if (exitDirection === 'right') {
    cardTransform = 'translate(520px, 24px) rotate(22deg)';
    cardOpacity = 0;
  } else if (exitDirection === 'left') {
    cardTransform = 'translate(-520px, 24px) rotate(-22deg)';
    cardOpacity = 0;
  }

  const likeStampOpacity =
    exitDirection === 'right'
      ? 1
      : Math.max(0, Math.min(1, (dragOffset.x - 15) / (SWIPE_THRESHOLD - 15)));
  const passStampOpacity =
    exitDirection === 'left'
      ? 1
      : Math.max(0, Math.min(1, (-dragOffset.x - 15) / (SWIPE_THRESHOLD - 15)));

  return (
    <section className="swipe-container swipe-stage-expand">
      {currentCat ? (
        <>
          <div key={currentCat._id} className="cat-card-enter">
            <div
              className={`swipe-card-draggable${isDragging ? ' is-dragging' : ''}`}
              style={{
                transform: cardTransform,
                opacity: cardOpacity,
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
            >
              {likeStampOpacity > 0 && (
                <div
                  className="swipe-stamp swipe-stamp-like"
                  style={{ opacity: likeStampOpacity }}
                >
                  {t('swipe.purr')}
                </div>
              )}

              {passStampOpacity > 0 && (
                <div
                  className="swipe-stamp swipe-stamp-pass"
                  style={{ opacity: passStampOpacity }}
                >
                  {t('swipe.hiss')}
                </div>
              )}

              <CatCard cat={currentCat} fadeDetails />
            </div>
          </div>

          <div className="swipe-actions cat-detail-fade-4">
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
