import { useLanguage } from '../i18n/useLanguage';

function formatAgeSuffix(age, t) {
  if (age === '' || age === null || age === undefined) return '';
  const num = Number(age);
  if (Number.isNaN(num)) return '';
  if (num === 0) return t('card.ageSuffixKitten');
  if (num >= 25) return t('card.ageSuffixMax');
  return t('card.ageSuffixYears', { age: num });
}

export default function CatCard({ cat }) {
  const { t } = useLanguage();

  if (!cat) return null;

  const traits = [
    cat.species ? t(`options.species.${cat.species}`) : null,
    cat.gender ? t(`options.gender.${cat.gender}`) : null,
    cat.domestication ? t(`options.domestication.${cat.domestication}`) : null,
  ].filter(Boolean);

  return (
    <article className="cat-card">
      {cat.imageUrl ? (
        <div className="cat-card-image-wrap">
          <img
            src={cat.imageUrl}
            alt={cat.name ? cat.name : t('card.catAlt')}
            className="cat-card-image"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      ) : (
        <div className="cat-card-banner" aria-hidden="true">
          <span className="cat-card-banner-icon">🐱</span>
        </div>
      )}

      <div className="cat-card-body">
        <div className="cat-card-header">
          <h2>
            {cat.name ? cat.name : t('card.unnamed')}
            {formatAgeSuffix(cat.age, t)}
          </h2>
          {cat.vibe && (
            <span className="vibe-badge">{t(`options.vibe.${cat.vibe}`)}</span>
          )}
        </div>

        {traits.length > 0 && (
          <div className="cat-traits">
            {traits.map((trait, idx) => (
              <span key={`${idx}-${trait}`} className="trait-pill">
                {trait}
              </span>
            ))}
          </div>
        )}

        {cat.lookingFor && (
          <p className="cat-looking-for">
            <strong>{t('card.lookingForLabel')}</strong>{' '}
            {t(`options.lookingFor.${cat.lookingFor}`)}
          </p>
        )}

        {cat.bio && <p className="cat-card-bio">{cat.bio}</p>}

        {cat.owner?.username && (
          <p className="cat-card-owner">
            {t('card.owner', { username: cat.owner.username })}
          </p>
        )}
      </div>
    </article>
  );
}
