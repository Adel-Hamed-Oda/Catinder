import { Link } from 'react-router-dom';
import { resolveImageUrl } from '../api/client';
import { useLanguage } from '../i18n/useLanguage';

export default function MatchModal({ matchedCat, onClose }) {
  const { t } = useLanguage();

  if (!matchedCat) return null;

  const resolvedAvatar = resolveImageUrl(matchedCat.imageUrl);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-emoji">😻</div>
        {resolvedAvatar && (
          <img
            src={resolvedAvatar}
            alt={matchedCat.name}
            className="modal-avatar"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
        <h2>{t('matchModal.title')}</h2>
        <p>
          {matchedCat.owner?.username
            ? t('matchModal.bodyWithOwner', {
                name: matchedCat.name,
                username: matchedCat.owner.username,
              })
            : t('matchModal.body', { name: matchedCat.name })}
        </p>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            {t('matchModal.keepSwiping')}
          </button>
          <Link to="/matches" className="btn btn-primary" onClick={onClose}>
            {t('matchModal.viewMatches')}
          </Link>
        </div>
      </div>
    </div>
  );
}
