import { useState } from 'react';
import { resolveImageUrl } from '../api/client';
import { formatExpenditureLabel } from '../constants/catOptions';
import { useLanguage } from '../i18n/useLanguage';

function formatAgeSuffix(age, t) {
  if (age === '' || age === null || age === undefined) return '';
  const num = Number(age);
  if (Number.isNaN(num)) return '';
  if (num === 0) return t('card.ageSuffixKitten');
  if (num >= 25) return t('card.ageSuffixMax');
  return t('card.ageSuffixYears', { age: num });
}

export default function CatCard({ cat, fadeDetails = false }) {
  const { t } = useLanguage();
  const [failedSrc, setFailedSrc] = useState(null);

  if (!cat) return null;

  const resolvedImageUrl = resolveImageUrl(cat.imageUrl);
  const showImage = Boolean(resolvedImageUrl) && failedSrc !== resolvedImageUrl;

  const traits = [
    cat.species ? t(`options.species.${cat.species}`) : null,
    cat.gender ? t(`options.gender.${cat.gender}`) : null,
    cat.domestication ? t(`options.domestication.${cat.domestication}`) : null,
  ].filter(Boolean);

  const hasExpenditure =
    cat.expenditure !== undefined && cat.expenditure !== null && cat.expenditure !== '';

  return (
    <article className={`cat-card${fadeDetails ? ' cat-card-fade-details' : ''}`}>
      {showImage ? (
        <div className="cat-card-image-wrap cat-detail-fade-1">
          <img
            src={resolvedImageUrl}
            alt={cat.name ? cat.name : t('card.catAlt')}
            className="cat-card-image"
            draggable={false}
            onError={() => {
              setFailedSrc(resolvedImageUrl);
            }}
          />
        </div>
      ) : (
        <div className="cat-card-banner cat-detail-fade-1" aria-hidden="true">
          <span className="cat-card-banner-icon">🐱</span>
        </div>
      )}

      <div className="cat-card-body">
        <div className="cat-card-header cat-detail-fade-2">
          <h2>
            {cat.name ? cat.name : t('card.unnamed')}
            {formatAgeSuffix(cat.age, t)}
          </h2>
          {cat.vibe && (
            <span className="vibe-badge">{t(`options.vibe.${cat.vibe}`)}</span>
          )}
        </div>

        {traits.length > 0 && (
          <div className="cat-traits cat-detail-fade-3">
            {traits.map((trait, idx) => (
              <span key={`${idx}-${trait}`} className="trait-pill">
                {trait}
              </span>
            ))}
          </div>
        )}

        <div className="cat-highlights cat-detail-fade-3">
          {cat.lookingFor && (
            <p className="cat-looking-for">
              <strong>{t('card.lookingForLabel')}</strong>{' '}
              {t(`options.lookingFor.${cat.lookingFor}`)}
            </p>
          )}

          {hasExpenditure && (
            <p className="cat-expenditure">
              <strong>{t('card.expenditureLabel')}</strong>{' '}
              {formatExpenditureLabel(cat.expenditure, t)}
            </p>
          )}
        </div>

        {cat.bio && <p className="cat-card-bio cat-detail-fade-4">{cat.bio}</p>}

        {cat.owner?.username && (
          <p className="cat-card-owner cat-detail-fade-4">
            {t('card.owner', { username: cat.owner.username })}
          </p>
        )}
      </div>
    </article>
  );
}
