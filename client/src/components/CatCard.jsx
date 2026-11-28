const FALLBACK_CAT_IMAGE =
  'https://placehold.co/600x700/ffe4e6/ff5864?text=Mystery+Kitty+%F0%9F%90%B1';

export default function CatCard({ cat }) {
  if (!cat) return null;

  return (
    <article className="cat-card">
      <div className="cat-card-image-wrap">
        <img
          src={cat.imageUrl || FALLBACK_CAT_IMAGE}
          alt={cat.name || 'Cat'}
          className="cat-card-image"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_CAT_IMAGE;
          }}
        />
      </div>

      <div className="cat-card-body">
        <div className="cat-card-header">
          <h2>
            {cat.name || 'Unnamed Kitty'}
            {cat.age !== '' && cat.age !== undefined ? `, ${cat.age}` : ''}
          </h2>
          {cat.vibe && <span className="vibe-badge">{cat.vibe}</span>}
        </div>

        {cat.bio && <p className="cat-card-bio">{cat.bio}</p>}

        {cat.owner?.username && (
          <p className="cat-card-owner">Human servant: @{cat.owner.username}</p>
        )}
      </div>
    </article>
  );
}
